// Liga o board no banco do artifact.
//   config/board   { nome, fundo, letra, idioma, agentes, modelo, partes, gostei }
//   livros/<id>    { nome, modo, parar, espera, ordem }   cada livro tem a própria fila
//   paginas/<id>   { nome, livro, capa, ordem }
//   quadros/<id>   { pagina, ordem, tipo, x, y, w, h, ...campos do tipo }
//   tarefas/<id>   { texto, pagina, livro, itens, estado, resumo, ordem }
// Cada quadro é um documento, então dá pra mexer em dois ao mesmo tempo sem um apagar o outro.
import { OPCOES, limparBoard, limparFila } from './nucleo.js'
import { definirIdioma, fala } from './idioma.js'
import { limpar, pacote, pedidoEmTexto } from './pedido.js'
export { pacote, pedidoEmTexto }

const COLECOES = ['config', 'livros', 'paginas', 'quadros', 'tarefas']
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const igual = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b)

// ---------- documentos <-> board ----------
const ordens = new Map() // caminho -> número que guarda a posição na lista

/** Dá um número crescente a cada um, mudando o menor número possível deles. */
export function numerar(caminhos) {
  const tem = caminhos.map((c) => ordens.get(c))
  // maior sequência que já está em ordem: esses ficam como estão
  const pontas = [], de = []
  tem.forEach((v, i) => {
    if (typeof v !== 'number') return
    let a = 0, b = pontas.length
    while (a < b) { const m = (a + b) >> 1; if (tem[pontas[m]] < v) a = m + 1; else b = m }
    de[i] = a ? pontas[a - 1] : -1
    pontas[a] = i
  })
  const fica = new Set()
  for (let i = pontas.length ? pontas.at(-1) : -1; i >= 0; i = de[i]) fica.add(i)
  const novo = []
  for (let i = 0; i < tem.length; i++) {
    if (fica.has(i)) { novo[i] = tem[i]; continue }
    let j = i
    while (j < tem.length && !fica.has(j)) j++
    const antes = i ? novo[i - 1] : null, depois = j < tem.length ? tem[j] : null, n = j - i
    for (let k = i; k < j; k++) novo[k] = antes === null ? (depois === null ? k + 1 : depois - (j - k)) : depois === null ? antes + (k - i + 1) : antes + ((depois - antes) * (k - i + 1)) / (n + 1)
    i = j - 1
  }
  if (novo.some((v, i) => i && !(v > novo[i - 1]))) novo.forEach((_, i) => { novo[i] = i + 1 })
  caminhos.forEach((c, i) => ordens.set(c, novo[i]))
  return novo
}

export function docsDe({ board, fila }) {
  const d = new Map()
  d.set('config/board', { nome: board.nome, fundo: board.fundo, letra: board.letra, idioma: board.idioma, ...Object.fromEntries(OPCOES.map((k) => [k, board[k]])) })
  const nl = numerar(board.livros.map((l) => 'livros/' + l.id))
  board.livros.forEach((l, k) => d.set('livros/' + l.id, { nome: l.nome, modo: l.modo, parar: l.parar, espera: l.espera, ordem: nl[k] }))
  const np = numerar(board.paginas.map((p) => 'paginas/' + p.id))
  board.paginas.forEach((p, k) => {
    d.set('paginas/' + p.id, { nome: p.nome, livro: p.livro, capa: p.capa ?? null, ordem: np[k] })
    const nq = numerar(p.itens.map((i) => 'quadros/' + i.id))
    p.itens.forEach((i, j) => { const { id, ...resto } = i; d.set('quadros/' + id, { pagina: p.id, ordem: nq[j], ...resto }) })
  })
  const nt = numerar(fila.tarefas.map((t) => 'tarefas/' + t.id))
  fila.tarefas.forEach((t, k) => { const { id, ...resto } = t; d.set('tarefas/' + id, { ...resto, ordem: nt[k] }) })
  return d
}

export function estadoDe(docs, nome) {
  definirIdioma(docs.get('config/board')?.idioma)
  const lista = (col) => [...docs].filter(([c]) => c.startsWith(col + '/')).map(([c, v]) => ({ ...v, id: c.slice(col.length + 1) }))
    .sort((a, b) => (a.ordem ?? 1e15) - (b.ordem ?? 1e15) || (a.id < b.id ? -1 : 1))
  for (const [c, v] of docs) if (typeof v?.ordem === 'number') ordens.set(c, v.ordem); else ordens.delete(c)
  const paginas = lista('paginas').map((p) => ({ id: p.id, nome: p.nome, livro: p.livro, capa: p.capa ?? null, itens: [] }))
  if (!paginas.length) paginas.push({ id: 'p1', nome: fala('Página {n}', { n: 1 }), itens: [] })
  for (const q of lista('quadros')) (paginas.find((p) => p.id === q.pagina) || paginas[0]).itens.push(q)
  // quadro que chegou sem lugar vai pra baixo dos outros
  for (const p of paginas) {
    const tem = (i) => Number.isFinite(i.x) && Number.isFinite(i.y)
    let y = Math.max(0, ...p.itens.filter(tem).map((i) => i.y + (i.h || 160) + 16))
    const x = Math.min(...p.itens.filter(tem).map((i) => i.x)), esq = Number.isFinite(x) ? x : 0
    for (const i of p.itens) if (!tem(i)) { i.x = esq; i.y = y; y += (i.h || 160) + 16 }
  }
  const cb = docs.get('config/board') || {}, cf = docs.get('config/fila') || {}
  const board = limparBoard({ ...cb, livros: lista('livros'), paginas }, nome)
  // board de antes dos livros guardava um modo só, em config/fila
  if (cf.modo === 'uma') for (const l of board.livros) if (!docs.get('livros/' + l.id)?.modo) l.modo = 'uma'
  return { board, fila: limparFila({ tarefas: lista('tarefas') }) }
}

/** Põe o estado novo dentro do velho, sem trocar os objetos que a tela já segura. */
export function fundir(S, novo) {
  const itens = new Map(S.board.paginas.flatMap((p) => p.itens.map((i) => [i.id, i]))), pags = new Map(S.board.paginas.map((p) => [p.id, p])), tars = new Map(S.fila.tarefas.map((t) => [t.id, t]))
  const paginas = novo.board.paginas.map((p) => Object.assign(pags.get(p.id) || {}, { ...p, itens: p.itens.map((i) => (itens.get(i.id)?.tipo === i.tipo ? Object.assign(itens.get(i.id), i) : i)) }))
  const tarefas = novo.fila.tarefas.map((t) => Object.assign(tars.get(t.id) || {}, t))
  Object.assign(S.board, novo.board, { paginas })
  Object.assign(S.fila, novo.fila, { tarefas })
}

// ---------- ligação ----------
/**
 * aoChegar(estado, antes) roda quando algo muda fora desta tela.
 * aoAvisar(tipo) conta o que houve: 'demora', 'voltou', 'falhou', 'cheio', 'so-ler', 'caiu'.
 */
export async function ligar({ nome, aoChegar, aoAvisar }) {
  const usar = (n) => (globalThis.claude?.use ? Promise.resolve(globalThis.claude.use(n)).catch(() => null) : Promise.resolve(null))
  const [pAssets, pRoom, pComentar] = [usar('assets'), usar('room'), usar('comments')], db = await usar('db')
  const eu = { S: null, soMemoria: !db, soLer: false, assets: null, room: null, comentar: null }
  pAssets.then((a) => { eu.assets = a })
  pRoom.then((r) => { eu.room = r; aoAvisar('claude') })
  pComentar.then((c) => { eu.comentar = c; aoAvisar('claude') })

  const brutos = new Map() // o que o banco mandou por último
  const sujos = new Map() // caminho -> { tipo: 'set' | 'update' | 'del', dado }
  const voando = new Map()
  let base = new Map()

  const porCima = (docs, mapa) => { for (const [c, m] of mapa) { if (m.tipo === 'del') docs.delete(c); else if (m.tipo === 'set') docs.set(c, m.dado); else if (docs.has(c)) docs.set(c, { ...docs.get(c), ...m.dado }) } }
  function montar() {
    const docs = new Map(brutos)
    porCima(docs, voando); porCima(docs, sujos)
    return estadoDe(docs, nome)
  }

  // ---- guardar: junta as mudanças e manda só o que mudou
  let relogio = null, parado = false, quietos = []
  const vazio = () => !sujos.size && !voando.size
  const acordarQuietos = () => { if (vazio()) { for (const f of quietos) f(); quietos = [] } }
  async function mandar(c, m) {
    const ref = db.doc(c)
    for (let vez = 0; ; vez++) {
      try {
        if (m.tipo === 'del') await ref.delete()
        else if (m.tipo === 'set') await ref.set(m.dado)
        else await ref.update(m.dado)
        if (parado) { parado = false; aoAvisar('voltou') }
        return
      } catch (e) {
        const cod = e?.code
        if (cod === 'invalid_argument' || cod === 'transform_error') {
          if (m.tipo === 'update' && !brutos.has(c)) return // já apagaram do outro lado
          eu.soLer = true; aoAvisar('so-ler'); return
        }
        if (cod === 'quota_exceeded') { aoAvisar('cheio'); return }
        if (cod === 'revoked' || cod === 'not_granted' || cod === 'capability_disabled' || cod === 'capability_removed') { eu.soLer = true; aoAvisar('caiu'); return }
        if (vez === 1 && !parado) { parado = true; aoAvisar('falhou') }
        await espera(Math.min(15000, 600 * 2 ** vez) * (0.7 + Math.random() * 0.6))
      }
    }
  }
  function bombear() {
    clearTimeout(relogio); relogio = null
    for (const [c, m] of sujos) {
      if (voando.size >= 6) break
      if (voando.has(c)) continue
      sujos.delete(c); voando.set(c, m)
      mandar(c, m).finally(() => {
        // guarda como verdade até o banco confirmar por conta própria
        if (m.tipo === 'del') brutos.delete(c); else brutos.set(c, m.tipo === 'set' ? m.dado : { ...brutos.get(c), ...m.dado })
        voando.delete(c); bombear(); acordarQuietos()
      })
    }
  }
  eu.guardar = (S, ja) => {
    const agora = docsDe(S)
    for (const [c, v] of agora) {
      const a = base.get(c), m = sujos.get(c)
      if (!a) { sujos.set(c, { tipo: 'set', dado: structuredClone(v) }); continue }
      const muda = Object.fromEntries(Object.entries(v).filter(([k, x]) => !igual(a[k], x)))
      if (!Object.keys(muda).length) continue
      // documento que só existe na tela (página 1, config) precisa ir inteiro
      if (m?.tipo === 'set' || (!brutos.has(c) && voando.get(c)?.tipo !== 'set')) sujos.set(c, { tipo: 'set', dado: structuredClone(v) })
      else sujos.set(c, { tipo: 'update', dado: structuredClone({ ...(m?.tipo === 'update' ? m.dado : {}), ...muda }) })
    }
    for (const c of base.keys()) if (!agora.has(c)) sujos.set(c, { tipo: 'del' })
    // a primeira página só existe na tela até a primeira mudança: aí vai junto
    if (sujos.size) for (const [c, v] of agora) if (c.startsWith('paginas/') && !brutos.has(c) && !voando.has(c) && !sujos.has(c)) sujos.set(c, { tipo: 'set', dado: structuredClone(v) })
    // mexeu em livro: os livros e o livro de cada página, que podiam só existir na tela, ficam gravados
    if ([...sujos.keys()].some((c) => c.startsWith('livros/'))) for (const [c, v] of agora) {
      if (sujos.has(c) || voando.has(c)) continue
      if (c.startsWith('livros/') && !brutos.has(c)) sujos.set(c, { tipo: 'set', dado: structuredClone(v) })
      if (c.startsWith('paginas/') && brutos.has(c) && brutos.get(c).livro !== v.livro) sujos.set(c, { tipo: 'update', dado: { livro: v.livro } })
    }
    base = agora
    if (eu.soMemoria || eu.soLer) { sujos.clear(); return }
    clearTimeout(relogio)
    if (ja) bombear(); else relogio = setTimeout(bombear, 350)
  }
  eu.quieto = () => new Promise((r) => { bombear(); if (vazio()) r(); else quietos.push(r) })
  eu.pendente = () => !vazio()

  if (!db) { eu.S = estadoDe(new Map(), nome); base = docsDe(eu.S); return eu }

  // ---- ouvir
  await new Promise((pronto) => {
    const certos = new Set(), vieram = new Set()
    let junto = null, aberto = false
    const abrir = () => { if (aberto) return; aberto = true; clearTimeout(demora); eu.S = montar(); base = docsDe(eu.S); pronto() }
    const demora = setTimeout(() => { aoAvisar('demora'); if (vieram.size === COLECOES.length && brutos.size) abrir() }, 10000)
    const chegou = () => {
      junto = null
      if (!aberto) { if (certos.size === COLECOES.length) abrir(); return }
      const novo = montar(), S = eu.S
      if (igual(novo.board, S.board) && igual(novo.fila, S.fila)) return
      const antes = structuredClone({ paginas: S.board.paginas.map((p) => p.id), tarefas: S.fila.tarefas })
      fundir(S, novo)
      base = docsDe(S)
      aoChegar(S, antes)
    }
    for (const col of COLECOES) {
      db.collection(col).onSnapshot((snap) => {
        vieram.add(col)
        const vivos = new Set()
        for (const d of snap.docs) { const c = col + '/' + d.id; vivos.add(c); brutos.set(c, structuredClone(d.data() || {})) }
        for (const c of [...brutos.keys()]) if (c.startsWith(col + '/') && !vivos.has(c)) brutos.delete(c)
        if (!snap.metadata.fromCache) certos.add(col)
        if (!junto) junto = setTimeout(chegou, 30)
      }, () => { eu.soLer = true; aoAvisar('caiu'); if (!aberto && vieram.size) abrir() })
    }
  })
  return eu
}

// ---------- imagens ----------
const LADO_MAX = 2600
async function deixarLeve(arq) {
  const direto = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'].includes(arq.type)
  if (direto && (arq.size < 5e6 || /gif|svg/.test(arq.type))) return arq
  const bm = await createImageBitmap(arq), z = Math.min(1, LADO_MAX / Math.max(bm.width, bm.height)), c = document.createElement('canvas')
  c.width = Math.round(bm.width * z); c.height = Math.round(bm.height * z)
  c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height)
  return new Promise((ok, nao) => c.toBlob((b) => (b ? ok(b) : nao(new Error(fala('não consegui ler')))), 'image/jpeg', 0.88))
}
export async function subirImagem(eu, arq) {
  if (eu.soMemoria || !eu.assets) throw new Error(eu.soLer || !eu.soMemoria ? fala('você não pode pôr imagem neste board') : fala('aqui eu não consigo guardar imagem'))
  const leve = await deixarLeve(arq).catch(() => { throw new Error(fala('não consegui abrir essa imagem')) })
  try { return (await eu.assets.upload(leve)).id } catch (e) { throw new Error(e?.code === 'unsupported_type' ? e.message : fala('não subiu. Tente de novo.')) }
}

// ---------- mandar a fila pro Claude do lado ----------
/**
 * Por onde a fila chega no Claude:
 *   comentario  sessão do projeto, que vigia os comentários do board. Vem primeiro: o app só pede permissão uma vez
 *   conversa    chat aberto ao lado. O app mostra uma confirmação a cada envio, e a página não pode tirar
 */
export async function verCaminho(eu) {
  const perguntar = async (f) => { try { return (await f()) || 'nada' } catch (e) { return e?.code || 'erro' } }
  const [conversa, comentario] = await Promise.all([
    eu.room?.canSendToClaudeSession ? perguntar(() => eu.room.canSendToClaudeSession()) : 'sem',
    eu.comentar?.canSendToClaude ? perguntar(() => eu.comentar.canSendToClaude()) : 'sem',
  ])
  return { por: comentario === 'available' ? 'comentario' : conversa === 'available' ? 'conversa' : conversa === 'available_if_summoned' ? 'conversa' : null, conversa, comentario }
}

const fios = new Map() // livro -> comentário onde a fila dele mora, pra não abrir um por clique
async function porComentario(eu, texto, onde, livro) {
  const fio = fios.get(livro)
  if (fio) {
    try { await eu.comentar.sendToClaude({ threadId: fio, text: texto }); return 'comentario' } catch (e) { if (!['not_found', 'reply_limit', 'invalid'].includes(e?.code)) throw e; fios.delete(livro) }
  }
  fios.set(livro, (await eu.comentar.sendToClaude({ anchor: await eu.comentar.anchorFor(onde), text: texto })).threadId)
  return 'comentario'
}
/** Chame direto do clique, sem esperar nada antes. Se um caminho falha, tenta o outro. */
export async function mandarFila(eu, caminho, S, tarefas, onde, livro) {
  const texto = pedidoEmTexto(S, tarefas, livro), dados = pacote(S, tarefas, livro), falhas = {}
  const direto = () => (eu.room?.sendToClaudeSession ? eu.room.sendToClaudeSession(dados, { deliver: 'send', attachPresence: false }).then(() => 'conversa') : Promise.reject({ code: 'sem' }))
  const comenta = () => (eu.comentar?.sendToClaude ? porComentario(eu, texto, onde, livro.id) : Promise.reject({ code: 'sem' }))
  const ordem = caminho?.por === 'comentario' ? [['comentario', comenta], ['conversa', direto]] : [['conversa', direto], ['comentario', comenta]]
  for (const [nome, ir] of ordem) {
    try { return await ir() } catch (e) {
      falhas[nome] = e?.code || 'erro'
      if (e?.code === 'consent_required') break // a pessoa disse não: não insiste por outro lado
    }
  }
  throw Object.assign(new Error('não chegou'), { falhas })
}
let ultimaVista = ''
/** Conta pro Claude do lado o que você está vendo, pra "pega esse aqui" funcionar. */
export function mostrarVista(eu, vista) {
  if (!eu.room?.presence) return
  const v = { board: limpar(vista.board, 80), ...(vista.livro ? { livro: { id: vista.livro.id, nome: limpar(vista.livro.nome, 60) } } : {}), pagina: { id: vista.pagina.id, nome: limpar(vista.pagina.nome, 60) }, escolhidos: vista.escolhidos.slice(0, 20).map((i) => ({ id: i.id, tipo: i.tipo, nome: limpar(i.nome, 50) })), na_fila: vista.naFila }
  const s = JSON.stringify(v)
  if (s === ultimaVista) return
  ultimaVista = s
  eu.room.presence(v).catch(() => {})
}
