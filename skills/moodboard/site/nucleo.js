// Regras do board.
// Toda mudança é uma "op". aplicar() muda o estado e devolve as ops que desfazem.

import { IDIOMAS, fala } from './idioma.js'

export const VERSAO_ARQUIVO = 1
export const FUNDOS = ['noite', 'musgo', 'papel', 'grafite']
export const LETRAS = ['limpa', 'conto']
export const PAPEIS = ['papel', 'lampada', 'ceu', 'tinta']
export const ESTADOS = ['fila', 'fazendo', 'feito', 'erro']
export const MODOS = ['todas', 'uma']
export const TIPOS = ['imagem', 'nota', 'titulo', 'grafico', 'cores']

const ID = /^[A-Za-z0-9_-]{1,40}$/
const COR = /^#[0-9a-fA-F]{6}$/
export const ARQUIVO = /^(exemplo\/[a-z0-9_-]{1,40}\.jpg|[A-Za-z0-9][A-Za-z0-9_.~-]{3,160})$/

export const idValido = (v) => typeof v === 'string' && ID.test(v)
export const novoId = (p = 'q') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

const texto = (v, max) => (typeof v === 'string' ? v : v == null ? '' : String(v)).slice(0, max)
const numero = (v, padrao, min, max) => {
  const n = typeof v === 'number' ? v : parseFloat(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : padrao
}
const umDe = (v, lista) => (lista.includes(v) ? v : lista[0])

/** Deixa um quadro seguro, ou devolve null se não der pra usar. */
export function limparItem(i) {
  if (!i || typeof i !== 'object' || !idValido(i.id) || !TIPOS.includes(i.tipo)) return null
  const o = { id: i.id, tipo: i.tipo, x: numero(i.x, 0, -1e6, 1e6), y: numero(i.y, 0, -1e6, 1e6), w: numero(i.w, 240, 16, 20000), h: numero(i.h, 160, 16, 20000) }
  if (i.tipo === 'imagem') {
    if (typeof i.arquivo !== 'string' || !ARQUIVO.test(i.arquivo)) return null
    return { ...o, arquivo: i.arquivo, legenda: texto(i.legenda, 200), detalhe: texto(i.detalhe, 600) }
  }
  if (i.tipo === 'nota') return { ...o, titulo: texto(i.titulo, 200), texto: texto(i.texto, 8000), papel: umDe(i.papel, PAPEIS) }
  if (i.tipo === 'titulo') return { ...o, texto: texto(i.texto, 300), detalhe: texto(i.detalhe, 300) }
  if (i.tipo === 'grafico') {
    const dados = (Array.isArray(i.dados) ? i.dados : []).slice(0, 24).filter(Array.isArray).map((d) => [texto(d[0], 80), numero(d[1], 0, 0, 1e12)])
    return { ...o, titulo: texto(i.titulo, 200), forma: umDe(i.forma, ['barras', 'pilha']), dados }
  }
  const cores = (Array.isArray(i.cores) ? i.cores : []).filter((c) => typeof c === 'string' && COR.test(c)).slice(0, 24)
  return { ...o, nome: texto(i.nome, 200), cores: cores.length ? cores : ['#24315c'] }
}

export function limparPagina(p) {
  if (!p || typeof p !== 'object' || !idValido(p.id)) return null
  return { id: p.id, nome: texto(p.nome, 80) || fala('Página'), livro: idValido(p.livro) ? p.livro : null, capa: typeof p.capa === 'string' && ARQUIVO.test(p.capa) ? p.capa : null, itens: unicos((Array.isArray(p.itens) ? p.itens : []).map(limparItem)) }
}

/** Um livro junta páginas e tem a própria fila: um pro xadrez, outro pra outra ideia. */
export const limparLivro = (l) => (l && typeof l === 'object' && idValido(l.id) ? { id: l.id, nome: texto(l.nome, 80).trim() || fala('Livro'), modo: umDe(l.modo, MODOS), parar: l.parar === true, espera: numero(l.espera, 0, 0, 1e14) } : null)
export const LIVRO_1 = 'l1'
/** Página sem livro nunca some nem entra no livro dos outros: vai pro l1, criado na hora. */
function porLivros(livros, paginas) {
  const tem = new Set(livros.map((l) => l.id)), soltas = paginas.filter((p) => !tem.has(p.livro))
  if (!soltas.length && livros.length) return livros
  for (const p of soltas) p.livro = LIVRO_1
  return tem.has(LIVRO_1) ? livros : [limparLivro({ id: LIVRO_1, nome: livros.length ? fala('Sem livro') : fala('Livro {n}', { n: 1 }) }), ...livros]
}

export function limparTarefa(t) {
  if (!t || typeof t !== 'object' || !idValido(t.id)) return null
  const txt = texto(t.texto, 8000).trim()
  if (!txt) return null
  return {
    id: t.id, texto: txt, pagina: idValido(t.pagina) ? t.pagina : null, livro: idValido(t.livro) ? t.livro : null,
    itens: (Array.isArray(t.itens) ? t.itens : []).filter(idValido).slice(0, 40),
    estado: umDe(t.estado, ESTADOS), resumo: texto(t.resumo, 2000),
  }
}

function unicos(lista) {
  const vistos = new Set()
  return lista.filter((x) => x && !vistos.has(x.id) && vistos.add(x.id))
}

// opções da pessoa. Todas começam desligadas
export const OPCOES = ['agentes', 'modelo', 'partes', 'gostei']
const opcoes = (b) => Object.fromEntries(OPCOES.map((k) => [k, b[k] === true]))

export const novoBoard = (nome) => ({ versao: VERSAO_ARQUIVO, nome: texto(nome, 120) || 'Moodboard', fundo: 'noite', letra: 'limpa', idioma: 'auto', ...opcoes({}), livros: [limparLivro({ id: LIVRO_1, nome: fala('Livro {n}', { n: 1 }) })], paginas: [{ id: 'p1', nome: fala('Página {n}', { n: 1 }), livro: LIVRO_1, capa: null, itens: [] }] })
export const novaFila = () => ({ versao: VERSAO_ARQUIVO, tarefas: [] })

export function limparBoard(b, nome) {
  const base = novoBoard(nome)
  if (!b || typeof b !== 'object') return base
  const paginas = unicos((Array.isArray(b.paginas) ? b.paginas : []).map(limparPagina))
  // um id de quadro só pode existir uma vez no board inteiro
  const vistos = new Set()
  for (const p of paginas) p.itens = p.itens.filter((i) => !vistos.has(i.id) && vistos.add(i.id))
  const todas = paginas.length ? paginas : base.paginas.map((p) => ({ ...p, livro: null }))
  const livros = porLivros(unicos((Array.isArray(b.livros) ? b.livros : []).map(limparLivro)), todas)
  return { versao: VERSAO_ARQUIVO, nome: texto(b.nome, 120) || base.nome, fundo: umDe(b.fundo, FUNDOS), letra: umDe(b.letra, LETRAS), idioma: umDe(b.idioma, IDIOMAS), ...opcoes(b), livros, paginas: todas }
}

export function limparFila(f) {
  if (!f || typeof f !== 'object') return novaFila()
  return { versao: VERSAO_ARQUIVO, tarefas: unicos((Array.isArray(f.tarefas) ? f.tarefas : []).map(limparTarefa)) }
}

/** De qual livro é a tarefa. Sem livro escrito, vale o da página; sem página, o primeiro livro. */
export function livroDaTarefa(board, t) {
  const tem = (id) => board.livros.find((l) => l.id === id)
  return tem(t.livro) || tem(board.paginas.find((p) => p.id === t.pagina)?.livro) || tem(LIVRO_1) || board.livros[0]
}

export function acharItem(board, id) {
  for (const pagina of board.paginas) {
    const indice = pagina.itens.findIndex((i) => i.id === id)
    if (indice >= 0) return { pagina, indice, item: pagina.itens[indice] }
  }
  return null
}

const falha = (m) => { throw new Error(m) }
const mover = (lista, de, para) => { const [x] = lista.splice(de, 1); lista.splice(Math.max(0, Math.min(lista.length, para)), 0, x) }
const lugar = (v, tamanho) => (Number.isInteger(v) && v >= 0 && v <= tamanho ? v : tamanho)

/** Troca campos de um objeto e devolve os valores de antes. */
function trocar(alvo, campos, limpar, fixos) {
  const antes = {}
  const novo = { ...alvo }
  for (const [k, v] of Object.entries(campos || {})) {
    if (fixos.includes(k) || !(k in alvo)) continue
    antes[k] = alvo[k]
    novo[k] = v
  }
  const limpo = limpar(novo) || falha(fala('mudança inválida'))
  Object.assign(alvo, limpo)
  return antes
}

export function aplicar(estado, op) {
  const { board, fila } = estado
  if (!op || typeof op !== 'object') falha(fala('op vazia'))
  const pag = (id) => board.paginas.find((p) => p.id === id) || falha(fala('página não existe') + ': ' + id)
  const liv = (id) => board.livros.find((l) => l.id === id) || falha(fala('livro não existe') + ': ' + id)
  switch (op.op) {
    case 'livro+': {
      const l = limparLivro(op.livro) || falha(fala('livro inválido'))
      if (board.livros.some((q) => q.id === l.id)) falha(fala('já existe um livro com esse id'))
      if (board.livros.length >= 60) falha(fala('livros demais'))
      board.livros.splice(lugar(op.indice, board.livros.length), 0, l)
      return [{ op: 'livro-', id: l.id }]
    }
    case 'livro~': {
      const l = liv(op.id), antes = {}
      if ('nome' in op) { antes.nome = l.nome; l.nome = texto(op.nome, 80).trim() || l.nome }
      if (MODOS.includes(op.modo)) { antes.modo = l.modo; l.modo = op.modo }
      return [{ op: 'livro~', id: op.id, ...antes }]
    }
    case 'livro-': {
      const l = liv(op.id), indice = board.livros.indexOf(l)
      if (board.livros.length === 1) falha(fala('o board precisa de um livro'))
      if (board.paginas.some((p) => p.livro === l.id)) falha(fala('o livro ainda tem páginas'))
      board.livros.splice(indice, 1)
      return [{ op: 'livro+', livro: l, indice }]
    }
    case 'livro^': {
      const l = liv(op.id), indice = board.livros.indexOf(l)
      mover(board.livros, indice, lugar(op.indice, board.livros.length))
      return [{ op: 'livro^', id: op.id, indice }]
    }
    case 'item+': {
      const p = pag(op.pagina), item = limparItem(op.item) || falha(fala('quadro inválido'))
      if (acharItem(board, item.id)) falha(fala('já existe um quadro com esse id'))
      if (p.itens.length >= 2000) falha(fala('página cheia'))
      p.itens.splice(lugar(op.indice, p.itens.length), 0, item)
      return [{ op: 'item-', id: item.id }]
    }
    case 'item~': {
      const a = acharItem(board, op.id) || falha(fala('quadro não existe') + ': ' + op.id)
      return [{ op: 'item~', id: op.id, campos: trocar(a.item, op.campos, limparItem, ['id', 'tipo']) }]
    }
    case 'item-': {
      const a = acharItem(board, op.id) || falha(fala('quadro não existe') + ': ' + op.id)
      a.pagina.itens.splice(a.indice, 1)
      return [{ op: 'item+', pagina: a.pagina.id, item: a.item, indice: a.indice }]
    }
    case 'item^': {
      const a = acharItem(board, op.id) || falha(fala('quadro não existe') + ': ' + op.id)
      mover(a.pagina.itens, a.indice, lugar(op.indice, a.pagina.itens.length))
      return [{ op: 'item^', id: op.id, indice: a.indice }]
    }
    case 'pag+': {
      const p = limparPagina(op.pagina) || falha(fala('página inválida'))
      if (board.paginas.some((q) => q.id === p.id)) falha(fala('já existe uma página com esse id'))
      if (board.paginas.length >= 400) falha(fala('páginas demais'))
      if (p.itens.some((i) => acharItem(board, i.id))) falha(fala('quadro repetido na página nova'))
      if (!board.livros.some((l) => l.id === p.livro)) p.livro = board.livros[0].id
      board.paginas.splice(lugar(op.indice, board.paginas.length), 0, p)
      return [{ op: 'pag-', id: p.id }]
    }
    case 'pag~': {
      const p = pag(op.id), antes = { nome: p.nome, capa: p.capa ?? null, livro: p.livro }
      if ('nome' in op) p.nome = texto(op.nome, 80).trim() || antes.nome
      if ('capa' in op) p.capa = ARQUIVO.test(op.capa || '') ? op.capa : null
      if ('livro' in op) p.livro = liv(op.livro).id
      return [{ op: 'pag~', id: op.id, ...antes }]
    }
    case 'pag-': {
      const p = pag(op.id), indice = board.paginas.indexOf(p)
      if (board.paginas.length === 1) falha(fala('o board precisa de uma página'))
      board.paginas.splice(indice, 1)
      return [{ op: 'pag+', pagina: p, indice }]
    }
    case 'pag^': {
      const p = pag(op.id), indice = board.paginas.indexOf(p)
      mover(board.paginas, indice, lugar(op.indice, board.paginas.length))
      return [{ op: 'pag^', id: op.id, indice }]
    }
    case 'board~': {
      const antes = {}
      if ('nome' in op) { antes.nome = board.nome; board.nome = texto(op.nome, 120).trim() || board.nome }
      if (FUNDOS.includes(op.fundo)) { antes.fundo = board.fundo; board.fundo = op.fundo }
      if (LETRAS.includes(op.letra)) { antes.letra = board.letra; board.letra = op.letra }
      if (IDIOMAS.includes(op.idioma)) { antes.idioma = board.idioma; board.idioma = op.idioma }
      for (const k of OPCOES) if (typeof op[k] === 'boolean') { antes[k] = board[k]; board[k] = op[k] }
      return [{ op: 'board~', ...antes }]
    }
    case 'tar+': {
      const t = limparTarefa(op.tarefa) || falha(fala('tarefa vazia'))
      if (fila.tarefas.some((q) => q.id === t.id)) falha(fala('já existe uma tarefa com esse id'))
      if (fila.tarefas.length >= 500) falha(fala('fila cheia'))
      fila.tarefas.splice(lugar(op.indice, fila.tarefas.length), 0, t)
      return [{ op: 'tar-', id: t.id }]
    }
    case 'tar~': {
      const t = fila.tarefas.find((q) => q.id === op.id) || falha(fala('tarefa não existe') + ': ' + op.id)
      return [{ op: 'tar~', id: op.id, campos: trocar(t, op.campos, limparTarefa, ['id']) }]
    }
    case 'tar-': {
      const indice = fila.tarefas.findIndex((q) => q.id === op.id)
      if (indice < 0) falha(fala('tarefa não existe') + ': ' + op.id)
      const [t] = fila.tarefas.splice(indice, 1)
      return [{ op: 'tar+', tarefa: t, indice }]
    }
    case 'tar^': {
      const indice = fila.tarefas.findIndex((q) => q.id === op.id)
      if (indice < 0) falha(fala('tarefa não existe') + ': ' + op.id)
      mover(fila.tarefas, indice, lugar(op.indice, fila.tarefas.length))
      return [{ op: 'tar^', id: op.id, indice }]
    }
    default: return falha(fala('op desconhecida') + ': ' + op.op)
  }
}

export const nomeDe = (i) => (i.legenda || i.titulo || i.nome || i.texto || fala({ imagem: 'Imagem', nota: 'Nota', titulo: 'Título', grafico: 'Gráfico', cores: 'Cores' }[i.tipo])).slice(0, 60)
