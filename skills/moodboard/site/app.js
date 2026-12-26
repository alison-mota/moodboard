import { FUNDOS, PAPEIS, acharItem, aplicar, nomeDe, novoId, livroDaTarefa } from './nucleo.js'
import { definirIdioma, fala, idioma } from './idioma.js'
import { ligar, mandarFila, mostrarVista, pedidoEmTexto, subirImagem, verCaminho } from './banco.js'

// ---------- ajudas ----------
const $ = (s) => document.querySelector(s)
const palco = $('#palco'), mundo = $('#mundo'), sobre = $('#sobre'), paineis = $('#paineis'), avisos = $('#avisos')
const guarda = { ler(k) { try { return localStorage.getItem('moodboard:' + k) } catch { return null } }, por(k, v) { try { localStorage.setItem('moodboard:' + k, v) } catch {} } }

function el(tag, props = {}, ...filhos) {
  const [nome, ...classes] = tag.split('.')
  const n = document.createElement(nome || 'div')
  if (classes.length) n.className = classes.join(' ')
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue
    if (k === 'cls') n.className += ' ' + v
    else if (k === 'estilo') Object.assign(n.style, v)
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v)
    else if (k in n && typeof v !== 'string') n[k] = v
    else if (k === 'value') n.value = v
    else n.setAttribute(k, v === true ? '' : v)
  }
  n.append(...filhos.flat(9).filter((f) => f !== null && f !== undefined && f !== false))
  return n
}
const DESENHO = {
  mover: '<path d="M4.5 3.5l11 5-4.7 1.8L9 15z"/>', mao: '<path d="M6.5 10V5.2a1.2 1.2 0 012.4 0V9M8.9 8.6V4a1.2 1.2 0 012.4 0v4.6M11.3 8.8V5a1.2 1.2 0 012.4 0v6.6c0 3-1.6 5-4.4 5-2.2 0-3.3-1-4.3-2.9l-1.6-3c-.6-1.2.9-2 1.7-1L6.5 11"/>',
  titulo: '<path d="M4.5 6V4.5h11V6M10 4.5v11M7.8 15.5h4.4"/>', nota: '<path d="M4 4h12v8l-4 4H4zM12 16v-4h4M7 8h6M7 11h2.5"/>', imagem: '<rect x="3" y="4" width="14" height="12" rx="2"/><circle cx="7.4" cy="8.2" r="1.3"/><path d="M3.6 14.6 8 11l2.4 2 3-3.6 3.4 4"/>',
  grafico: '<path d="M4.5 16V9.5M10 16V4M15.5 16v-4.5"/>', cores: '<rect x="3" y="5" width="14" height="10" rx="2"/><path d="M7.6 5v10M12.3 5v10"/>', mais: '<path d="M10 4.5v11M4.5 10h11"/>', menos: '<path d="M4.5 10h11"/>',
  recuo: '<path d="M8 4.5l5.5 5.5L8 15.5"/>',
  abrir: '<path d="M11.5 3.5h5v5M16.5 3.5l-6 6M8.5 16.5h-5v-5M3.5 16.5l6-6"/>', fechar: '<path d="M16.5 8.5h-5v-5M11.5 8.5l5-5M3.5 11.5h5v5M8.5 11.5l-5 5"/>', copiar: '<rect x="7" y="7" width="9.5" height="9.5" rx="2"/><path d="M13 7V5.5a2 2 0 00-2-2H5.5a2 2 0 00-2 2V11a2 2 0 002 2H7"/>',
  lixo: '<path d="M4 6h12M8 6V4h4v2M5.5 6l.8 10h7.4l.8-10M8.5 9v4M11.5 9v4"/>', lapis: '<path d="M4 16l.8-3.4L13 4.4a1.4 1.4 0 012 0l.6.6a1.4 1.4 0 010 2L7.4 15.2z"/>', play: '<path d="M6.5 4.5l9 5.5-9 5.5z" fill="currentColor"/>', parar: '<rect x="5.5" y="5.5" width="9" height="9" rx="1.5" fill="currentColor"/>',
  sobe: '<path d="M10 15.5v-11M5.5 9L10 4.5 14.5 9"/>', desce_curto: '<path d="M5.5 8l4.5 4.5L14.5 8"/>', desce: '<path d="M10 4.5v11M5.5 11l4.5 4.5 4.5-4.5"/>', x: '<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>', volta: '<path d="M7.5 5L4 8.5 7.5 12M4 8.5h7.5a4 4 0 010 8H9"/>', vai: '<path d="M12.5 5L16 8.5 12.5 12M16 8.5H8.5a4 4 0 000 8H11"/>',
  livro: '<path d="M4.5 15.2V5a1.8 1.8 0 011.8-1.8h9.2v13.3H6.1a1.6 1.6 0 010-3.2h9.4M8 6.6h4.6"/>',
  estrela: '<path d="M10 3.5l2 4.2 4.6.6-3.4 3.2.9 4.6L10 13.9l-4.1 2.2.9-4.6L3.4 8.3l4.6-.6z"/>', pontos: '<path d="M5 10h.01M10 10h.01M15 10h.01" stroke-width="2.6"/>', arrumar: '<rect x="3.5" y="3.5" width="7.5" height="6" rx="1"/><rect x="13" y="3.5" width="3.5" height="6" rx="1"/><rect x="3.5" y="11.5" width="4" height="5" rx="1"/><rect x="9.5" y="11.5" width="7" height="5" rx="1"/>', de_novo: '<path d="M15.5 10a5.5 5.5 0 11-1.8-4.1M15.8 3.5v3.2h-3.2"/>',
}
function icone(n, t = 20) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); for (const [k, v] of Object.entries({ width: t, height: t, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); s.innerHTML = DESENHO[n]; return s }
const bt = (ic, nome, faz, cls = '', extra = {}) => el('button.b.so', { type: 'button', 'aria-label': nome, title: nome, cls, onclick: faz, ...extra }, icone(ic, cls.includes('mini') ? 16 : 19))

// ---------- estado ----------
let aFocar = null // campo que recebe o cursor assim que entra na tela
let S = null // o que está salvo: { board, fila }
let L = null // a ligação com o banco
let caminho = { por: null } // por onde a fila chega no Claude
let mandando = false
const V = { pagina: null, sel: new Set(), ferramenta: 'mover', espaco: false, vista: { x: 0, y: 0, z: 1 }, livre: false, amplo: null, recuo: false, aberto: null, editando: null, holofote: false }
const pagina = () => S.board.paginas.find((p) => p.id === V.pagina) || S.board.paginas[0]
const livro = () => S.board.livros.find((l) => l.id === pagina().livro) || S.board.livros[0]
const doLivro = (id = livro().id) => S.board.paginas.filter((p) => p.livro === id)
const escolhidos = () => pagina().itens.filter((i) => V.sel.has(i.id))
// cada livro tem a própria fila: sem dizer qual, vale a do livro aberto
const tarefasDe = (l = livro()) => S.fila.tarefas.filter((t) => livroDaTarefa(S.board, t) === l)
const fazendo = (l) => tarefasDe(l).find((t) => t.estado === 'fazendo')
// depois do Rodar o botão espera o Claude pegar a fila, senão um segundo clique manda tudo de novo
const ESPERA = 60000
const esperando = (l = livro()) => { const falta = (l.espera || 0) - Date.now(); return falta > 0 && falta <= ESPERA && naFila(l).length > 0 }
let relogioEspera = null
function esperar(l, ms) { l.espera = ms ? Date.now() + ms : 0; L.guardar(S, true); clearTimeout(relogioEspera); if (ms) relogioEspera = setTimeout(desenhar, ms + 50) }
const naFila = (l) => tarefasDe(l).filter((t) => t.estado === 'fila')

function avisar(texto, acao, nome) {
  const n = el('div.flut.aviso', {}, el('span', {}, texto), acao && el('button.b.mini', { type: 'button', onclick: () => { n.remove(); acao() } }, nome))
  avisos.append(n)
  while (avisos.children.length > 2) avisos.firstChild.remove()
  setTimeout(() => n.remove(), acao ? 7000 : 4200)
}

// ---------- mudar, salvar e desfazer ----------
const passado = [], futuro = []
function mudar(ops, { juntar = null, historia = true } = {}) {
  if (L.soLer) { avisar(fala('Você só pode ver este board.')); return false }
  const volta = []
  try { for (const op of ops) volta.unshift(...aplicar(S, op)) } catch (e) {
    for (const op of volta) try { aplicar(S, op) } catch {}
    avisar(e.message)
    return false
  }
  if (historia) {
    const ultimo = passado.at(-1)
    if (juntar && ultimo?.juntar === juntar && Date.now() - ultimo.quando < 1500) { ultimo.vai = [...ultimo.vai, ...ops]; ultimo.quando = Date.now() } else passado.push({ volta, vai: ops, juntar, quando: Date.now(), pagina: V.pagina })
    if (passado.length > 200) passado.shift()
    futuro.length = 0
  }
  L.guardar(S)
  desenhar()
  return true
}
function refazer(de, para, campo) {
  const h = de.pop()
  if (!h) return avisar(campo === 'volta' ? fala('Nada pra desfazer.') : fala('Nada pra refazer.'))
  const ops = h[campo]
  if (!mudar(ops, { historia: false })) return
  para.push(h)
  if (S.board.paginas.some((p) => p.id === h.pagina) && h.pagina !== V.pagina) irPara(h.pagina)
  const vivos = new Set(pagina().itens.map((i) => i.id))
  V.sel = new Set([...V.sel].filter((id) => vivos.has(id)))
  desenhar()
}
const desfazer = () => refazer(passado, futuro, 'volta')
const refaz = () => refazer(futuro, passado, 'vai')

// ---------- vista ----------
const margens = () => (V.amplo ? { l: innerWidth <= 1020 ? 148 : 212, r: V.recuo ? 60 : 372, t: 36, b: 92 } : { l: 24, r: 24, t: innerWidth <= 560 ? 130 : 84, b: 92 })
const caixa = (itens) => { const g = itens.map(geo); const x = Math.min(...g.map((i) => i.x)), y = Math.min(...g.map((i) => i.y)); return { x, y, w: Math.max(...g.map((i) => i.x + i.w)) - x, h: Math.max(...g.map((i) => i.y + i.h)) - y } }
function encaixar(macio = true, itens = pagina().itens) {
  const m = margens(), W = Math.max(160, innerWidth - m.l - m.r), H = Math.max(160, innerHeight - m.t - m.b)
  V.livre = false
  if (!itens.length) V.vista = { x: m.l + W / 2 - 300, y: m.t + H / 2 - 200, z: 1 }
  else {
    const c = caixa(itens), zw = Math.min(1.4, W / c.w), z = Math.max(Math.min(zw, H / c.h), Math.min(zw, 0.45))
    V.vista = { z, x: m.l + (W - c.w * z) / 2 - c.x * z, y: m.t + Math.max(0, (H - c.h * z) / 2) - c.y * z }
  }
  mundo.classList.toggle('macio', macio)
  desenharVista()
}
function zoom(f, cx = innerWidth / 2, cy = innerHeight / 2, macio = true) {
  const v = V.vista, z = Math.min(4, Math.max(0.05, v.z * f)), q = z / v.z
  V.vista = { z, x: cx - (cx - v.x) * q, y: cy - (cy - v.y) * q }
  V.livre = true
  mundo.classList.toggle('macio', macio)
  desenharVista()
}
const noMundo = (x, y) => ({ x: (x - V.vista.x) / V.vista.z, y: (y - V.vista.y) / V.vista.z })
const centro = () => { const m = margens(); return noMundo((m.l + innerWidth - m.r) / 2, (m.t + innerHeight - m.b) / 2) }
function irPara(id, sel) { V.pagina = id; V.sel = new Set(sel || []); V.editando = null; if (V.aberto !== 'fila') V.aberto = null; guarda.por('pagina', id); guarda.por('livro', livro().id); guarda.por('pagina-' + livro().id, id); encaixar(false); desenhar() }

// ---------- desenhar ----------
let arrasto = null // { geo: Map(id -> {x,y,w,h}) } enquanto o dedo está na tela
const geo = (i) => arrasto?.geo?.get(i.id) || i
const nos = new Map()
const COR_BARRA = ['#ffc861', '#f28a5b', '#9db7f5', '#a5d6a0', '#d9b3ef', '#f2e7cf']
const urlDe = (a) => (a.startsWith('exemplo/') ? a : '/_blob/' + a)
const foto = (i) => (i?.tipo === 'imagem' ? urlDe(i.arquivo) : null)
const mini = (src) => el('span.mini-foto', {}, src && el('img', { src, alt: '', draggable: 'false', onerror: (e) => e.target.remove() }))

// endereço escrito na nota vira link
const comLinks = (t) => t.split(/(https:\/\/[^\s<>"]+)/).map((p, k) => (k % 2 ? el('a', { href: p, target: '_blank', rel: 'noopener noreferrer', draggable: 'false' }, p.replace(/^https:\/\//, '')) : p))
function miolo(i) {
  if (i.tipo === 'imagem') return [el('img', { src: foto(i), alt: '', draggable: 'false', onerror: (e) => e.target.parentNode?.classList.add('sem') }), (i.legenda || i.detalhe) && el('div.legenda', {}, i.legenda && el('b', {}, i.legenda), i.detalhe && el('span', {}, i.detalhe))]
  if (i.tipo === 'titulo') return [el('b', {}, i.texto), i.detalhe && el('span', {}, i.detalhe)]
  if (i.tipo === 'nota') return [i.titulo && el('b', {}, i.titulo), i.texto && el('span', {}, comLinks(i.texto))]
  if (i.tipo === 'cores') return i.cores.map((c) => el('i', { title: c, estilo: { background: c } }))
  const topo = Math.max(1e-9, ...i.dados.map((d) => d[1])), cor = (k) => COR_BARRA[k % COR_BARRA.length]
  return [i.titulo && el('b', {}, i.titulo), i.forma === 'pilha'
    ? el('div.pilha', {}, i.dados.map((d, k) => el('div', { estilo: { flex: String(Math.max(d[1], topo / 40)), background: cor(k) } }, el('span', {}, d[0]), el('span', {}, String(d[1])))))
    : el('div.barras', {}, i.dados.map((d, k) => el('div', {}, el('span', {}, d[0]), el('span', {}, String(d[1])), el('i', { estilo: { width: Math.max(1, (d[1] / topo) * 100) + '%', background: cor(k) } }))))]
}
const doQuadro = (id) => S.fila.tarefas.filter((t) => t.itens.includes(id))
function pinoDe(id) {
  const ts = doQuadro(id)
  if (!ts.length) return null
  const vivas = ts.filter((t) => t.estado === 'fila' || t.estado === 'fazendo')
  if (vivas.length) return el('span.pino', {}, vivas.some((t) => t.estado === 'fazendo') ? fala('Fazendo') : vivas.map((t) => naFila().indexOf(t) + 1).join(', '))
  const u = ts.at(-1)
  return el('span.pino', { cls: u.estado }, u.estado === 'erro' ? fala('Deu erro') : fala('Feito'))
}
function desenharMundo() {
  const p = pagina(), vivos = new Set(), agora = fazendo()
  let antes = null
  for (const i of p.itens) {
    vivos.add(i.id)
    let n = nos.get(i.id)
    if (!n) { n = el('div.q', { 'data-id': i.id, tabindex: 0, role: 'group' }); nos.set(i.id, n) }
    const quieto = arrasto && n.assinatura
    const editando = V.editando === i.id
    const pino = quieto ? null : pinoDe(i.id)
    const ass = quieto || (editando ? 'editando' : JSON.stringify([i.tipo, i.arquivo, i.legenda, i.detalhe, i.titulo, i.texto, i.papel, i.forma, i.dados, i.cores, pino?.textContent, pino?.className]))
    if (n.assinatura !== ass) {
      n.assinatura = ass
      n.className = `q q-${i.tipo}${i.papel ? ' p-' + i.papel : ''}`
      n.setAttribute('aria-label', nomeDe(i))
      n.replaceChildren(...miolo(i).filter(Boolean), ...(pino ? [pino] : []))
      if (editando) porEditor(n, i)
    }
    const g = geo(i)
    Object.assign(n.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' })
    if (i.tipo === 'titulo') { const f = Math.max(12, g.h * 0.8) + 'px'; n.style.fontSize = ''; for (const f1 of n.querySelectorAll('b, textarea')) f1.style.fontSize = f }
    n.classList.toggle('escolhido', V.sel.has(i.id))
    n.classList.toggle('mexendo', !!arrasto?.geo?.has(i.id))
    n.classList.toggle('aceso', !!agora?.itens.includes(i.id))
    if (antes ? antes.nextSibling !== n : mundo.firstChild !== n) { if (!n.contains(document.activeElement) || !n.isConnected) mundo.insertBefore(n, antes ? antes.nextSibling : mundo.firstChild) }
    antes = n
  }
  for (const [id, n] of nos) if (!vivos.has(id)) { n.remove(); nos.delete(id) }
  mundo.classList.toggle('holofote', V.holofote && !!agora && p.itens.some((i) => agora.itens.includes(i.id)))
}
function porEditor(n, i) {
  const campo = 'texto'
  const t = el('textarea', { 'aria-label': fala('Texto do quadro'), value: i[campo], onpointerdown: (e) => e.stopPropagation(), oninput: () => mudarCampo(i, { [campo]: t.value }, true), onblur: () => fecharEditor(i), onkeydown: (e) => { e.stopPropagation(); if (e.key === 'Escape' || (e.key === 'Enter' && (i.tipo === 'titulo' || e.ctrlKey || e.metaKey))) { e.preventDefault(); t.blur() } } })
  n.append(t)
  aFocar = t
}
function fecharEditor(i) {
  if (V.editando !== i.id) return
  V.editando = null
  desenhar()
  const n = nos.get(i.id)
  if (i.tipo === 'nota' && n && n.scrollHeight > i.h + 2) mudarCampo(i, { h: Math.ceil(n.scrollHeight) + 4 })
}
const mudarCampo = (i, campos, digitando) => mudar([{ op: 'item~', id: i.id, campos }], { juntar: digitando ? i.id + ':' + Object.keys(campos).join() : null })

function desenharVista() {
  const v = V.vista
  mundo.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.z})`
  mundo.style.setProperty('--anel', 2.5 / v.z + 'px')
  let p = 26 * v.z
  while (p < 14) p *= 2
  palco.style.backgroundSize = `${p}px ${p}px`
  palco.style.backgroundPosition = `${v.x}px ${v.y}px`
  const t = $('#zoom')
  if (t) t.textContent = Math.round(v.z * 100) + '%'
  desenharSobre()
}
function desenharSobre() {
  const ns = [], v = V.vista, sel = escolhidos()
  if (sel.length === 1 && !V.editando && !V.holofote) {
    const g = geo(sel[0])
    for (const [c, a, b, cur] of [['nw', 0, 0, 'nwse-resize'], ['ne', 1, 0, 'nesw-resize'], ['sw', 0, 1, 'nesw-resize'], ['se', 1, 1, 'nwse-resize']]) ns.push(el('div.alca', { 'data-canto': c, estilo: { left: v.x + (g.x + g.w * a) * v.z + 'px', top: v.y + (g.y + g.h * b) * v.z + 'px', cursor: cur } }))
  }
  for (const g of arrasto?.guias || []) ns.push(el('div.guia', { estilo: g.x !== undefined ? { left: v.x + g.x * v.z + 'px', top: 0, width: '1px', height: '100%' } : { top: v.y + g.y * v.z + 'px', left: 0, height: '1px', width: '100%' } }))
  if (arrasto?.laco) { const l = arrasto.laco; ns.push(el('div.laco', { estilo: { left: l.x + 'px', top: l.y + 'px', width: l.w + 'px', height: l.h + 'px' } })) }
  if (sel.length && !arrasto && !V.editando && !V.holofote && V.aberto !== 'pedir') ns.push(barraDe(sel))
  sobre.replaceChildren(...ns)
  const b = sobre.querySelector('.barra')
  if (b) {
    const c = caixa(sel), x = v.x + c.x * v.z, y = v.y + c.y * v.z, w = c.w * v.z, h = c.h * v.z, bw = b.offsetWidth, m = margens()
    const dentro = sel.length === 1 && sel[0].tipo === 'imagem' && w >= bw + 170
    const min = V.amplo ? m.l - 8 : 12, max = innerWidth - bw - (V.amplo ? m.r - 8 : 12)
    const embaixo = y + h + 10 + 48 < innerHeight - 78
    b.style.left = Math.max(min, Math.min(max, dentro ? x + w - bw - 10 : x)) + 'px'
    b.style.top = Math.max(V.amplo ? 12 : 72, Math.min(innerHeight - 136, dentro ? y + h - 58 : embaixo ? y + h + 10 : y - 58)) + 'px'
  }
}
function barraDe(sel) {
  const um = sel.length === 1 ? sel[0] : null
  return el('div.flut.barra.linha', {},
    el('button.b.forte', { type: 'button', onclick: pedir }, fala('Pedir pro Claude')),
    um && (um.tipo === 'nota' || um.tipo === 'titulo') && bt('lapis', fala('Escrever'), () => { V.editando = um.id; desenhar() }),
    um?.tipo === 'imagem' && um.arquivo !== pagina().capa && bt('estrela', fala('Usar como capa da página'), () => { if (mudar([{ op: 'pag~', id: V.pagina, capa: um.arquivo }])) avisar(fala('Virou a capa da página.'), desfazer, fala('Desfazer')) }),
    um && um.tipo !== 'nota' && um.tipo !== 'titulo' && !V.amplo && bt('lapis', fala('Editar'), () => { V.aberto = 'editar'; desenhar() }),
    um?.tipo === 'imagem' && bt('cores', fala('Tirar as cores da imagem'), () => tirarCores(um)),
    sel.length > 1 && bt('arrumar', fala('Arrumar em mosaico'), () => arrumar(sel)),
    bt('copiar', fala('Duplicar'), duplicar), bt('lixo', fala('Apagar'), apagar))
}

let painelAss = ''
function desenharPaineis(forca) {
  const foco = document.activeElement, dentro = paineis.contains(foco) && /INPUT|TEXTAREA|SELECT/.test(foco.tagName)
  const sel = escolhidos()
  const ass = JSON.stringify([V.amplo, cabe(), V.aberto, V.ferramenta, V.pagina, [...V.sel], caminho.por, mandando, esperando(), idioma(), S.board.agentes, S.board.modelo, S.board.partes, S.board.gostei, S.fila, S.board.fundo, S.board.letra, S.board.livros, S.board.paginas.map((p) => [p.id, p.nome, p.livro, capaDe(p), p.itens.length > 0]), passado.length > 0, futuro.length > 0, sel.map((i) => [i.papel, i.forma, i.dados?.length, i.cores, i.tipo])])
  if (dentro && !forca) { // não tira o cursor de quem está digitando
    if (ass !== painelAss) foco.addEventListener('blur', () => setTimeout(() => desenharPaineis()), { once: true })
    for (const c of paineis.querySelectorAll('[data-medida]')) if (c !== foco && sel[0]) c.value = Math.round(geo(sel[0])[c.dataset.medida])
    return
  }
  if (ass === painelAss && !forca) {
    for (const c of paineis.querySelectorAll('[data-medida]')) if (sel[0]) c.value = Math.round(geo(sel[0])[c.dataset.medida])
    return
  }
  painelAss = ass
  const rolagem = Object.fromEntries([...paineis.querySelectorAll('[data-rola]')].map((n) => [n.dataset.rola, n.scrollTop]))
  const ps = [barraFerramentas()]
  if (V.amplo) ps.push(trilho(), lado(sel), puxador())
  else {
    ps.push(pilulaPaginas(), canto())
    if (V.aberto === 'fila') ps.push(el('div.flut.lado.solta.coluna', { 'data-rola': 'fila' }, painelFila()))
    if (V.aberto === 'editar' && sel.length === 1) ps.push(el('div.flut.lado.solta.coluna', { 'data-rola': 'editar' }, painelQuadro(sel[0])))
    if (V.aberto === 'board') ps.push(el('div.flut.lado.solta.coluna', { 'data-rola': 'board' }, painelBoard()))
  }
  if (V.aberto === 'pedir' && sel.length) ps.push(painelPedir(sel))
  if (!pagina().itens.length) ps.unshift(vazio())
  paineis.replaceChildren(...ps)
  for (const n of paineis.querySelectorAll('[data-rola]')) n.scrollTop = rolagem[n.dataset.rola] || 0
  document.body.classList.toggle('amplo', V.amplo)
  ajustarPaginas()
}
// a lista de páginas nunca encosta no Rodar, e a página aberta fica à vista
function ajustarPaginas() {
  const canto = $('.canto'), ps = $('.paginas'), on = $('.paginas .pg.on')
  if (!canto || !ps) return
  ps.style.maxWidth = (innerWidth <= 560 ? innerWidth - 20 : innerWidth - canto.offsetWidth - 44) + 'px'
  const preso = $('.paginas .livro')?.offsetWidth || 0
  if (on && (on.offsetLeft - preso < ps.scrollLeft || on.offsetLeft + on.offsetWidth > ps.scrollLeft + ps.clientWidth)) ps.scrollLeft = on.offsetLeft - preso - 10
}
function desenhar() {
  definirIdioma(S.board.idioma); document.documentElement.lang = idioma() === 'pt' ? 'pt-BR' : 'en'
  document.body.dataset.fundo = S.board.fundo
  document.body.dataset.letra = S.board.letra
  document.title = S.board.nome === 'Moodboard' ? 'Moodboard' : S.board.nome + ' | Moodboard'
  palco.classList.toggle('mao', V.ferramenta === 'mao' || V.espaco)
  desenharMundo(); desenharVista(); desenharPaineis(!!(V.aberto === 'pedir' && !$('.pedir')))
  ajustarPaginas()
  desenharVistaPro()
  if (aFocar) { const c = aFocar; aFocar = null; if (c.isConnected) { c.focus(); if (c.closest('.q-nota')) c.setSelectionRange(c.value.length, c.value.length); else c.select() } }
}

const desenharVistaPro = () => { if (S && !arrasto) mostrarVista(L, { board: S.board.nome, livro: livro(), pagina: pagina(), escolhidos: escolhidos().map((i) => ({ id: i.id, tipo: i.tipo, nome: nomeDe(i) })), naFila: naFila().length }) }

// ---------- painéis ----------
// a capa é da página, não um quadro. Sem capa, usa a primeira imagem
const capaDe = (p) => (p.capa ? urlDe(p.capa) : foto(p.itens.find((i) => i.tipo === 'imagem')))
function barraFerramentas() {
  const f = (n, ic, nome) => bt(ic, nome, () => { V.ferramenta = n; desenhar() }, 'g ' + (V.ferramenta === n ? 'forte' : ''), { 'aria-pressed': String(V.ferramenta === n) })
  return el('div.flut.ferramentas.linha', { role: 'toolbar', 'aria-label': fala('Ferramentas') },
    f('mover', 'mover', fala('Mover quadros (V)')), f('mao', 'mao', fala('Andar pelo board (H ou espaço)')), el('span.sep'),
    bt('imagem', fala('Imagem (I)'), () => $('#escolher').click(), 'g'), bt('nota', fala('Nota (N)'), () => novo('nota'), 'g'), bt('titulo', fala('Título (T)'), () => novo('titulo'), 'g'), bt('grafico', fala('Gráfico'), () => novo('grafico'), 'g'), bt('cores', fala('Cores'), () => novo('cores'), 'g'), el('span.sep'),
    bt('volta', fala('Desfazer (Ctrl+Z)'), desfazer, 'g', { disabled: !passado.length }), bt('vai', fala('Refazer (Ctrl+Shift+Z)'), refaz, 'g dispensa', { disabled: !futuro.length }), el('span.sep.dispensa'),
    bt('menos', fala('Diminuir zoom'), () => zoom(0.8), 'g dispensa'), el('button.b.g.dispensa', { type: 'button', id: 'zoom', title: fala('Mostrar tudo (1)'), 'aria-label': fala('Mostrar tudo'), onclick: () => encaixar() }, Math.round(V.vista.z * 100) + '%'), bt('mais', fala('Aumentar zoom'), () => zoom(1.25), 'g dispensa'))
}
const botaoPagina = (p, cls = '') => el('button.b', { type: 'button', cls: cls + (p.id === V.pagina ? ' on' : ''), 'aria-pressed': String(p.id === V.pagina), title: p.id === V.pagina ? fala('Clique de novo para opções') : p.nome, onclick: (e) => (p.id === V.pagina ? menuPagina(p, e.currentTarget) : irPara(p.id)) }, mini(capaDe(p)), el('span', {}, p.nome))
const maisPagina = () => { const id = novoId('p'), l = livro().id; if (mudar([{ op: 'pag+', pagina: { id, livro: l, nome: fala('Página {n}', { n: doLivro(l).length + 1 }), itens: [] } }])) irPara(id) }
const pilulaPaginas = () => el('div.flut.paginas.linha', { role: 'group', 'aria-label': fala('Páginas') }, el('button.b.livro', { type: 'button', title: fala('Livro: {nome}', { nome: livro().nome }), 'aria-label': fala('Livro {nome}. Trocar ou criar', { nome: livro().nome }), 'aria-haspopup': 'menu', onclick: (e) => menuLivro(livro(), e.currentTarget, true) }, icone('livro', 18), el('span', {}, livro().nome), S.board.livros.some((l) => l !== livro() && fazendo(l)) && el('i.selo.vivo', { title: fala('O Claude está em outro livro') }), icone('desce_curto', 14)), doLivro().map((p) => botaoPagina(p, 'pg')), bt('mais', fala('Página nova'), maisPagina))
// o que a fila de cada livro está fazendo, sem precisar abrir
const selo = (l) => (fazendo(l) ? el('i.selo.vivo', { title: fala('O Claude está neste livro') }) : naFila(l).length ? el('i.selo', { title: fala('{n} na fila', { n: naFila(l).length }) }, String(naFila(l).length)) : null)
const botaoLivro = (l) => { const on = l === livro(); return el('button.b.livro', { type: 'button', cls: on ? 'on' : '', 'aria-pressed': String(on), title: on ? fala('{nome}. Clique de novo para opções', { nome: l.nome }) : l.nome, onclick: (e) => (on ? menuLivro(l, e.currentTarget) : abrirLivro(l.id)) }, icone('livro', 17), el('span', {}, l.nome), selo(l), on && icone('pontos', 15)) }
const trilho = () => el('div.flut.trilho.coluna', { 'data-rola': 'trilho' }, el('button.b', { type: 'button', title: fala('Esconder os painéis'), onclick: () => modo(false) }, icone('fechar', 17), el('span.rot', {}, fala('Voltar'))),
  el('div.livros.coluna', { role: 'group', 'aria-label': fala('Livros') }, el('p.dica', {}, fala('Livros')), S.board.livros.map(botaoLivro), el('button.b.livro', { type: 'button', title: fala('Livro novo'), onclick: maisLivro }, icone('mais', 17), el('span', {}, fala('Livro novo')))),
  el('p.dica.rot', {}, fala('Páginas')), doLivro().map((p) => botaoPagina(p, 'pg')), el('button.b', { type: 'button', title: fala('Página nova'), onclick: maisPagina }, icone('mais', 17), el('span.rot', {}, fala('Página'))))

// ---------- livros ----------
function abrirLivro(id) {
  const ps = doLivro(id), g = guarda.ler('pagina-' + id)
  if (ps.length) return irPara((ps.find((p) => p.id === g) || ps[0]).id)
  const nova = novoId('p') // livro vazio, feito pelo Claude: abre com uma página
  if (mudar([{ op: 'pag+', pagina: { id: nova, livro: id, nome: fala('Página {n}', { n: 1 }), itens: [] } }])) irPara(nova)
}
function maisLivro() {
  const id = novoId('l'), p = novoId('p'), usados = new Set(S.board.livros.map((l) => l.nome))
  let n = S.board.livros.length + 1
  while (usados.has(fala('Livro {n}', { n }))) n++
  if (!mudar([{ op: 'livro+', livro: { id, nome: fala('Livro {n}', { n }), modo: livro().modo } }, { op: 'pag+', pagina: { id: p, livro: id, nome: fala('Página {n}', { n: 1 }), itens: [] } }])) return
  irPara(p); renomearLivro(S.board.livros.find((l) => l.id === id))
}
function apagarLivro(l) {
  if (fazendo(l)) return avisar(fala('O Claude está neste livro. Aperte Parar antes de apagar.'))
  const ps = doLivro(l.id), ts = tarefasDe(l), i = S.board.livros.indexOf(l), vai = S.board.livros[i ? i - 1 : 1]
  const voltar = V.pagina
  if (!doLivro(vai.id).length) abrirLivro(vai.id)
  if (!mudar([...ts.map((t) => ({ op: 'tar-', id: t.id })), ...ps.map((p) => ({ op: 'pag-', id: p.id })), { op: 'livro-', id: l.id }])) return
  abrirLivro(vai.id)
  avisar(fala(ps.length === 1 ? fala('Livro "{nome}" apagado, com 1 página.') : fala('Livro "{nome}" apagado, com {n} páginas.'), { nome: l.nome, n: ps.length }), () => { desfazer(); if (S.board.paginas.some((p) => p.id === voltar)) irPara(voltar) }, fala('Desfazer'))
}
function menuLivro(l, perto, lista) {
  const ls = S.board.livros, i = ls.indexOf(l)
  abrirMenu(perto, (it) => [
    lista && ls.map((q) => it('livro', q.nome, () => abrirLivro(q.id), false, q === l ? 'on' : '', selo(q))), it('mais', fala('Livro novo'), maisLivro), el('hr'),
    it('lapis', fala('Mudar o nome do livro'), () => renomearLivro(l)), it('sobe', fala('Livro pra antes'), () => mudar([{ op: 'livro^', id: l.id, indice: i - 1 }]), i === 0), it('desce', fala('Livro pra depois'), () => mudar([{ op: 'livro^', id: l.id, indice: i + 1 }]), i === ls.length - 1), it('lixo', fala('Apagar livro'), () => apagarLivro(l), ls.length === 1)])
}
const renomearLivro = (l) => trocarNome(paineis.querySelector(V.amplo ? '.livros .livro.on' : '.paginas .livro'), fala('Nome do livro'), l.nome, (nome) => mudar([{ op: 'livro~', id: l.id, nome }]))
function abrirMenu(perto, montar) {
  $('.menu')?.remove()
  const r = perto.getBoundingClientRect(), some = () => { m.remove(); removeEventListener('pointerdown', fora, true) }
  const fora = (e) => { if (!m.contains(e.target)) some() }
  const it = (ic, nome, faz, desligado, cls = '', fim = null) => el('button.b', { type: 'button', cls, disabled: desligado, onclick: () => { some(); faz() } }, icone(ic, 17), el('span', {}, nome), fim)
  const m = el('div.flut.menu.coluna', { onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); some(); perto.isConnected && perto.focus() } } }, montar(it))
  paineis.append(m)
  const x = V.amplo ? r.right + 10 : r.left, y = V.amplo ? r.top : r.bottom + 8
  m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px'
  m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px'
  setTimeout(() => addEventListener('pointerdown', fora, true))
  m.querySelector('button:not([disabled])').focus()
}
function menuPagina(p, perto) {
  const irmas = doLivro(p.livro), i = irmas.indexOf(p), so = irmas.length === 1, pos = (q) => S.board.paginas.indexOf(q)
  abrirMenu(perto, (it) => [
    it('lapis', fala('Mudar o nome'), () => renomear(p)), it('sobe', fala('Mover pra antes'), () => mudar([{ op: 'pag^', id: p.id, indice: pos(irmas[i - 1]) }]), i === 0), it('desce', fala('Mover pra depois'), () => mudar([{ op: 'pag^', id: p.id, indice: pos(irmas[i + 1]) }]), i === irmas.length - 1),
    it('lixo', fala('Apagar página'), () => { if (mudar([{ op: 'pag-', id: p.id }])) { irPara(doLivro(p.livro)[Math.max(0, i - 1)].id); avisar(fala('Página "{nome}" apagada.', { nome: p.nome }), desfazer, fala('Desfazer')) } }, so),
    S.board.livros.length > 1 && [el('hr'), el('p.dica', {}, fala('Mover pro livro')), S.board.livros.filter((l) => l.id !== p.livro).map((l) => it('livro', l.nome, () => { if (mudar([{ op: 'pag~', id: p.id, livro: l.id }, ...S.fila.tarefas.filter((t) => t.pagina === p.id && t.estado === 'fila').map((t) => ({ op: 'tar~', id: t.id, campos: { livro: l.id } }))])) { irPara(p.id); avisar(fala('Página foi pro livro "{nome}".', { nome: l.nome }), desfazer, fala('Desfazer')) } }, so))]])
}
function trocarNome(alvo, rotulo, valor, gravar) {
  const c = el('input.campo.troca', { value: valor, 'aria-label': rotulo, maxlength: 80, onkeydown: (e) => { e.stopPropagation(); if (e.key === 'Enter') c.blur(); if (e.key === 'Escape') { c.value = valor; c.blur() } }, onblur: () => { const nome = c.value.trim(); if (nome && nome !== valor) gravar(nome); desenharPaineis(true) } })
  alvo?.replaceWith(c); c.focus(); c.select()
}
const renomear = (p) => trocarNome([...paineis.querySelectorAll('.pg.on')][0], fala('Nome da página'), p.nome, (nome) => mudar([{ op: 'pag~', id: p.id, nome }]))
function canto() {
  const fila = naFila(), fotos = fila.slice(0, 3).map((t) => mini(foto(acharItem(S.board, t.itens[0] || '')?.item)))
  return el('div.flut.canto.linha', {},
    el('button.b', { type: 'button', 'aria-expanded': String(V.aberto === 'fila'), onclick: () => abrir('fila') }, fotos.length > 0 && el('span.fotos.rot', {}, fotos), fila.length ? fala('{n} na fila', { n: fila.length }) : fala('Fila')),
    botaoRodar(), bt('pontos', fala('Fundo, letra e opções do board'), () => abrir('board')), cabe() && bt('abrir', fala('Abrir os painéis'), () => modo(true)))
}
const abrir = (q) => { V.aberto = V.aberto === q ? null : q; desenhar(); olharClaude() }
const cabe = () => innerWidth >= 900
function modo(amplo) { V.querAmplo = amplo; V.amplo = amplo && cabe(); V.aberto = null; guarda.por('amplo', amplo ? '1' : '0'); document.body.classList.toggle('amplo', V.amplo); if (!V.livre) encaixar(); desenhar() }
const botaoRodar = () => fazendo()
  ? el('button.b.contorno', { type: 'button', disabled: livro().parar, onclick: () => { livro().parar = true; L.guardar(S, true); avisar(fala('O Claude para depois desta tarefa.')); desenhar() } }, icone('parar', 16), livro().parar ? fala('Parando') : fala('Parar'))
  : el('button.b.forte', { type: 'button', disabled: !naFila().length || mandando || esperando(), title: esperando() ? fala('O pedido já foi. Esperando o Claude pegar.') : null, onclick: rodar }, icone('play', 16), mandando ? fala('Enviando') : esperando() ? fala('Enviado') : fala('Rodar'))
function rodar() {
  if (mandando || esperando()) return
  const l = livro(), fila = naFila(l) // no modo "uma", o pedido diz pra ir de uma em uma até acabar
  // o envio sai direto do clique: o app só aceita assim
  const ida = mandarFila(L, caminho, S, fila, palco, l)
  l.parar = false
  for (const t of fila) t.livro = l.id // tarefa antiga não dizia de qual livro era
  L.guardar(S, true)
  mandando = true; desenhar()
  ida.then((por) => {
    // na conversa a pessoa ainda confirma, e pode desistir: ali a espera é curta
    esperar(l, por === 'conversa' ? 8000 : ESPERA)
    avisar(por === 'conversa' ? fala('Confira o pedido na conversa e aperte enviar.') : fala('Fila do livro "{nome}" enviada. A resposta vem no comentário do board.', { nome: l.nome }))
  }, (e) => {
    const f = e.falhas || {}
    if (f.comentario === 'consent_required') return avisar(fala('Preciso da sua permissão pra comentar no board. Aperte Rodar de novo e permita.'))
    avisar(fala('Não chegou no Claude ({a}, {b}).', { a: f.conversa || '-', b: f.comentario || '-' }), () => copiarPedido(fila, l), fala('Copiar pedido'))
  }).finally(() => { mandando = false; desenhar(); olharClaude() })
}
async function copiarPedido(fila, l) {
  try { await navigator.clipboard.writeText(pedidoEmTexto(S, fila, l)); avisar(fala('Copiado. Cole na conversa do projeto.')) } catch { avisar(fala('Peça na conversa: "rode a fila do Moodboard".')) }
}
async function olharClaude() { const c = await verCaminho(L), mudou = c.por !== caminho.por; caminho = c; if (mudou && S) desenhar() }

// o painel da direita recua e volta no mesmo botão. A escolha fica neste navegador
const nomePuxador = () => (V.recuo ? fala('Mostrar o painel') : fala('Recuar o painel'))
const puxador = () => el('button.flut.puxador', { type: 'button', title: nomePuxador(), 'aria-label': nomePuxador(), 'aria-expanded': String(!V.recuo), onclick: () => recuar(!V.recuo) }, icone('recuo', 18), fazendo() ? el('i.selo.vivo') : naFila().length > 0 && el('i.selo', {}, String(naFila().length)))
function recuar(sim) {
  V.recuo = sim; guarda.por('recuo', sim ? '1' : '0')
  document.body.classList.toggle('recuo', sim)
  const b = $('.puxador') // muda no lugar, pra deslizar em vez de piscar
  if (b) { b.title = nomePuxador(); b.setAttribute('aria-label', b.title); b.setAttribute('aria-expanded', String(!sim)) }
  if (V.livre) desenharVista(); else encaixar()
}
function lado(sel) {
  return el('aside.flut.lado.coluna', { 'aria-label': fala('Quadro e fila'), 'data-rola': 'lado' }, sel.length ? [sel.length === 1 ? painelQuadro(sel[0]) : painelVarios(sel), el('hr'), painelFila()] : [painelFila(), el('hr'), painelBoard()])
}
const rotulo = (nome, campo) => el('label.rotulo', {}, nome, campo)
const entrada = (i, campo, extra = {}) => el(extra.grande ? 'textarea.campo' : 'input.campo', { value: String(i[campo] ?? ''), rows: extra.grande, placeholder: extra.dica, oninput: (e) => mudarCampo(i, { [campo]: e.target.value }, true) })
function painelQuadro(i) {
  const med = (nome, k) => rotulo(nome, el('input.campo', { 'data-medida': k, inputmode: 'numeric', value: String(Math.round(i[k])), onchange: (e) => { const v = parseFloat(e.target.value.replace(',', '.')); if (Number.isFinite(v)) mudarCampo(i, k === 'w' && i.tipo === 'imagem' ? { w: v, h: Math.round((v * i.h) / i.w) } : { [k]: v }) } }))
  const itens = pagina().itens, pos = itens.indexOf(i)
  const nome = { imagem: fala('Imagem'), nota: fala('Nota'), titulo: fala('Título'), grafico: fala('Gráfico'), cores: fala('Cores') }[i.tipo]
  const corpo = {
    imagem: () => [rotulo(fala('Legenda'), entrada(i, 'legenda')), rotulo(fala('Por que está aqui'), entrada(i, 'detalhe', { grande: 2, dica: fala('Ex.: a luz dessa janela') })), el('button.b.contorno', { type: 'button', onclick: () => tirarCores(i) }, icone('cores', 17), fala('Tirar as cores'))],
    nota: () => [rotulo(fala('Título'), entrada(i, 'titulo')), rotulo(fala('Texto'), entrada(i, 'texto', { grande: 4 })), el('div.papeis', { role: 'group', 'aria-label': fala('Papel da nota') }, PAPEIS.map((p) => el('button', { type: 'button', cls: 'p-' + p + (i.papel === p ? ' on' : ''), 'aria-label': fala('Papel {p}', { p: fala(PAPEL_NOME[p]) }), 'aria-pressed': String(i.papel === p), onclick: () => mudarCampo(i, { papel: p }) })))],
    titulo: () => [rotulo(fala('Texto'), entrada(i, 'texto')), rotulo(fala('Detalhe à direita'), entrada(i, 'detalhe'))],
    grafico: () => {
      const por = (dados, d) => mudarCampo(i, { dados }, d)
      return [rotulo(fala('Título'), entrada(i, 'titulo')), el('div.linha', {}, ['barras', 'pilha'].map((f) => el('button.b', { type: 'button', cls: 'contorno ' + (i.forma === f ? 'on' : ''), 'aria-pressed': String(i.forma === f), onclick: () => mudarCampo(i, { forma: f }) }, f === 'barras' ? fala('Barras') : fala('Pilha')))),
        el('div.tabela', {}, i.dados.flatMap((d, k) => [el('input.campo', { value: d[0], 'aria-label': fala('Nome da linha {n}', { n: k + 1 }), oninput: (e) => por(i.dados.map((q, j) => (j === k ? [e.target.value, q[1]] : q)), true) }), el('input.campo', { value: String(d[1]), inputmode: 'decimal', 'aria-label': fala('Valor da linha {n}', { n: k + 1 }), onchange: (e) => por(i.dados.map((q, j) => (j === k ? [q[0], parseFloat(e.target.value.replace(',', '.')) || 0] : q))) }), bt('x', fala('Tirar linha'), () => por(i.dados.filter((_, j) => j !== k)), 'mini')])),
        el('button.b.contorno', { type: 'button', onclick: () => por([...i.dados, [fala('Item {n}', { n: i.dados.length + 1 }), 1]]) }, icone('mais', 17), fala('Linha'))]
    },
    cores: () => [rotulo(fala('Nome'), entrada(i, 'nome')), el('div.paleta', {}, i.cores.map((c, k) => el('label', {}, el('input', { type: 'color', value: c, 'aria-label': fala('Cor {n}, {c}', { n: k + 1, c }), onchange: (e) => mudarCampo(i, { cores: i.cores.map((q, j) => (j === k ? e.target.value : q)) }) }), i.cores.length > 1 && el('button', { type: 'button', 'aria-label': fala('Tirar a cor {c}', { c }), onclick: (e) => { e.preventDefault(); mudarCampo(i, { cores: i.cores.filter((_, j) => j !== k) }) } }, '×'))), bt('mais', fala('Cor nova'), () => mudarCampo(i, { cores: [...i.cores, '#ffc861'] }), 'contorno')), el('p.dica', {}, i.cores.join('  '))],
  }[i.tipo]()
  return [el('h2.nome', {}, nome), corpo, el('div.quatro', {}, med('X', 'x'), med('Y', 'y'), med(fala('Larg.'), 'w'), med(fala('Alt.'), 'h')),
    el('div.linha', {}, el('button.b.contorno', { type: 'button', disabled: pos === itens.length - 1, onclick: () => mudar([{ op: 'item^', id: i.id, indice: itens.length }]) }, fala('Pra frente')), el('button.b.contorno', { type: 'button', disabled: pos === 0, onclick: () => mudar([{ op: 'item^', id: i.id, indice: 0 }]) }, fala('Pra trás'))),
    V.amplo && formPedir([i])]
}
const painelVarios = (sel) => [el('h2.nome', {}, fala('{n} quadros', { n: sel.length })), el('button.b.contorno', { type: 'button', onclick: () => arrumar(sel) }, icone('arrumar', 18), fala('Arrumar em mosaico')), formPedir(sel)]
function formPedir(sel) {
  const t = el('textarea.campo', { rows: 3, placeholder: fala('Ex.: usa essa luz no menu do jogo'), id: 'pedido', onkeydown: (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); f.requestSubmit() } } })
  const f = el('form.coluna', { estilo: { gap: '8px' }, onsubmit: (e) => { e.preventDefault(); if (criarTarefa(t.value, sel)) mostrarTarefa('#pedido') } }, el('label.meio', { for: 'pedido' }, sel.length > 1 ? fala('O que eu faço com eles?') : fala('O que eu faço com esse quadro?')), t, el('button.b.forte.g', { type: 'submit' }, fala('Pôr na fila')))
  return f
}
const PAPEL_NOME = { papel: 'Papel', lampada: 'Lampião', ceu: 'Céu', tinta: 'Tinta' }
const FUNDO_NOME = { noite: 'Noite', musgo: 'Musgo', papel: 'Papel', grafite: 'Grafite' }
const opcao = (campo, nome, dica) => el('label.opcao', {}, el('input', { type: 'checkbox', checked: S.board[campo], onchange: (e) => mudar([{ op: 'board~', [campo]: e.target.checked }]) }), el('span', {}, el('b', {}, nome), el('small', {}, dica)))
const painelBoard = () => [
  rotulo(fala('Nome do board'), el('input.campo', { value: S.board.nome, maxlength: 120, onchange: (e) => mudar([{ op: 'board~', nome: e.target.value }]) })),
  el('p.meio', {}, fala('Fundo')), el('div.fundos', {}, FUNDOS.map((f) => el('button.b', { type: 'button', cls: S.board.fundo === f ? 'on' : '', 'aria-pressed': String(S.board.fundo === f), onclick: () => mudar([{ op: 'board~', fundo: f }]) }, el('i.f-' + f), fala(FUNDO_NOME[f])))),
  el('p.meio', {}, fala('Letra dos títulos')), el('div.linha', {}, [['limpa', fala('Limpa')], ['conto', fala('De conto')]].map(([v, n]) => el('button.b.contorno', { type: 'button', cls: S.board.letra === v ? 'on' : '', 'aria-pressed': String(S.board.letra === v), onclick: () => mudar([{ op: 'board~', letra: v }]) }, n))),
  el('p.meio', {}, fala('Como o Claude trabalha')),
  opcao('agentes', fala('Um agente por livro'), fala('Os livros andam ao mesmo tempo. Gasta mais do seu plano.')),
  opcao('modelo', fala('Modelo automático por tarefa'), fala('Tarefa grande usa o modelo mais forte, tarefa simples usa um leve.')),
  opcao('partes', fala('Separar referências'), fala('Cada referência vem em Design, Mecânica e Resumo.')),
  opcao('gostei', fala('Nota "O que eu gostei"'), fala('Cada referência ganha uma nota vazia pra você escrever.')),
  el('label.linha.idioma', {}, fala('Idioma'), el('select.campo', { onchange: (e) => mudar([{ op: 'board~', idioma: e.target.value }]) }, [['auto', fala('Automático')], ['pt', 'Português'], ['en', 'English']].map(([v, n]) => el('option', { value: v, selected: S.board.idioma === v }, v === 'auto' ? fala(n) : n)))),
  el('p.dica', {}, fala('Cole imagem, texto ou cores com Ctrl+V. Segure Shift pra escolher vários. Espaço anda pelo board.'))]
const NOME_ESTADO = { fila: 'Na fila', fazendo: 'Fazendo agora', feito: 'Feito', erro: 'Deu erro' }
// a tarefa nova aparece na hora, e o cursor fica no campo pra próxima
function mostrarTarefa(campo) { desenharPaineis(true); $(campo)?.focus() }
function painelFila() {
  const novaT = el('input.campo', { id: 'nova-tarefa', placeholder: fala('Tarefa sem quadro'), 'aria-label': fala('Tarefa sem quadro') })
  const ts = tarefasDe(), ordem = [...ts.filter((t) => t.estado === 'fazendo'), ...naFila(), ...ts.filter((t) => t.estado === 'erro'), ...ts.filter((t) => t.estado === 'feito').reverse()]
  const feitas = ts.filter((t) => t.estado === 'feito')
  return [el('div.linha', { estilo: { justifyContent: 'space-between' } }, el('h2.meio', {}, naFila().length ? fala('{n} na fila', { n: naFila().length }) : fazendo() ? fala('Rodando a última') : fala('Fila vazia')), botaoRodar()),
    S.board.livros.length > 1 && el('p.dono', {}, icone('livro', 16), el('span', {}, livro().nome)),
    el('p.sinal', { cls: caminho.por || fazendo() ? 'on' : '', estilo: { margin: 0 } }, el('i'), fazendo() ? fala('O Claude está nesta fila') : caminho.por === 'conversa' ? fala('Rodar manda a fila pra conversa ao lado.') : caminho.por ? (S.board.agentes ? fala('Rodar manda a fila pro agente deste livro.') : fala('Rodar manda a fila pro Claude.')) : fala('Sem Claude ouvindo. Peça na conversa: "roda a fila".')),
    el('label.linha', { estilo: { justifyContent: 'space-between', color: 'var(--fraco)' } }, fala('Quando rodar'), el('select.campo', { onchange: (e) => mudar([{ op: 'livro~', id: livro().id, modo: e.target.value }]) }, el('option', { value: 'todas', selected: livro().modo === 'todas' }, fala('Tudo num pedido só')), el('option', { value: 'uma', selected: livro().modo === 'uma' }, fala('Uma por vez, até acabar')))),
    ordem.map(linhaTarefa),
    el('form.linha', { estilo: { gap: '8px' }, onsubmit: (e) => { e.preventDefault(); if (criarTarefa(novaT.value, [])) mostrarTarefa('#nova-tarefa') } }, novaT, bt('mais', fala('Pôr na fila'), undefined, 'contorno', { type: 'submit' })),
    feitas.length > 1 && el('button.b.mini', { type: 'button', onclick: () => { mudar(feitas.map((t) => ({ op: 'tar-', id: t.id }))); avisar(fala('Tarefas feitas saíram da lista.'), desfazer, fala('Desfazer')) } }, fala('Limpar as feitas'))]
}
function linhaTarefa(t) {
  const a = acharItem(S.board, t.itens[0] || ''), fila = naFila(), k = fila.indexOf(t), pos = (q) => S.fila.tarefas.indexOf(q)
  const ver = () => { if (a) { irPara(a.pagina.id, t.itens); V.livre = false } else if (S.board.paginas.some((p) => p.id === t.pagina)) irPara(t.pagina) }
  const txt = el('div.txt', {}, t.texto)
  const editar = () => { const c = el('textarea.campo', { value: t.texto, rows: 3, 'aria-label': fala('Texto da tarefa'), onblur: () => { if (c.value.trim() && c.value !== t.texto) mudar([{ op: 'tar~', id: t.id, campos: { texto: c.value } }]); desenharPaineis(true) }, onkeydown: (e) => { if (e.key === 'Escape') { c.value = t.texto; c.blur() } if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); c.blur() } } }); txt.replaceWith(c); c.focus() }
  const acoes = t.estado === 'fila' ? [bt('sobe', fala('Passar na frente'), () => mudar([{ op: 'tar^', id: t.id, indice: pos(fila[k - 1]) }]), 'mini', { disabled: k === 0 }), bt('desce', fala('Deixar pra depois'), () => mudar([{ op: 'tar^', id: t.id, indice: pos(fila[k + 1]) }]), 'mini', { disabled: k === fila.length - 1 }), bt('lapis', fala('Mudar o texto'), editar, 'mini'), bt('lixo', fala('Tirar da fila'), () => tirarTarefa(t), 'mini')]
    : t.estado === 'fazendo' ? [el('button.b.mini', { type: 'button', onclick: () => mudar([{ op: 'tar~', id: t.id, campos: { estado: 'fila' } }]) }, fala('Devolver pra fila'))]
      : [el('button.b.mini', { type: 'button', onclick: () => mudar([{ op: 'tar~', id: t.id, campos: { estado: 'fila', resumo: '' } }]) }, icone('de_novo', 15), fala('De novo')), bt('lixo', fala('Tirar da lista'), () => tirarTarefa(t), 'mini')]
  return el('div.tarefa', { cls: t.estado }, el('button.foto-b', { type: 'button', 'aria-label': fala('Ver o quadro da tarefa'), onclick: ver }, mini(foto(a?.item))), el('div.corpo', {}, el('div.est', {}, fala(NOME_ESTADO[t.estado])), txt, t.resumo && el('div.res', {}, t.resumo), el('div.acoes', {}, acoes)))
}
const tirarTarefa = (t) => { if (mudar([{ op: 'tar-', id: t.id }])) avisar(fala('Tarefa tirada.'), desfazer, fala('Desfazer')) }
function painelPedir(sel) {
  const c = el('input.campo', { id: 'pedido', placeholder: fala('Ex.: usa essa luz no menu'), onkeydown: (e) => { if (e.key === 'Escape') { V.aberto = null; c.blur(); desenhar() } } })
  aFocar = c
  return el('form.flut.pedir.linha', { onsubmit: (e) => { e.preventDefault(); const v = c.value; if (!v.trim()) return; c.blur(); V.aberto = 'fila'; if (!criarTarefa(v, sel)) V.aberto = 'pedir'; desenharPaineis(true) } }, mini(foto(sel.find((i) => i.tipo === 'imagem'))), el('div.corpo', {}, el('label.meio', { for: 'pedido' }, sel.length > 1 ? fala('O que eu faço com esses {n} quadros?', { n: sel.length }) : fala('O que eu faço com "{nome}"?', { nome: nomeDe(sel[0]) })), el('div.linha', { estilo: { gap: '8px' } }, c, el('button.b.forte.g', { type: 'submit' }, fala('Pôr na fila')))))
}
const vazio = () => el('div.vazio', {}, el('h1', {}, fala('Comece por uma imagem')), el('p', {}, fala('Cole com Ctrl+V, arraste um arquivo pra cá ou escolha uma opção.')), el('div.linha', {}, el('button.b.forte.g', { type: 'button', onclick: () => $('#escolher').click() }, icone('imagem', 18), fala('Escolher imagem')), el('button.b.contorno.g', { type: 'button', onclick: () => novo('nota') }, fala('Escrever nota')), S.board.paginas.every((p) => !p.itens.length) && el('button.b.contorno.g', { type: 'button', onclick: porExemplo }, fala('Ver um exemplo'))))

// ---------- ações ----------
async function porExemplo() {
  try {
    // dois livros de assuntos diferentes, pra mostrar que cada livro é um projeto
    const ex = await (await fetch(idioma() === 'en' ? 'exemplo/board.en.json' : 'exemplo/board.json')).json(), [primeiro, ...outros] = ex.livros
    const ids = new Map([[primeiro.id, livro().id], ...outros.map((l) => [l.id, novoId('l')])])
    const novas = ex.paginas.map((p) => ({ ...p, id: novoId('p'), livro: ids.get(p.livro), itens: p.itens.map((i) => ({ ...i, id: novoId('q') })) }))
    const velhas = S.board.paginas.map((p) => ({ op: 'pag-', id: p.id }))
    if (mudar([{ op: 'livro~', id: livro().id, nome: primeiro.nome }, ...outros.map((l) => ({ op: 'livro+', livro: { ...l, id: ids.get(l.id) } })), ...novas.map((pagina) => ({ op: 'pag+', pagina })), ...velhas, { op: 'board~', letra: ex.letra, fundo: ex.fundo }])) { irPara(novas[0].id); avisar(fala('Este é um exemplo. Mexa à vontade.'), () => { desfazer(); irPara(S.board.paginas[0].id) }, fala('Tirar')) }
  } catch { avisar(fala('Não consegui abrir o exemplo.')) }
}
function criarTarefa(texto, sel) {
  if (!texto.trim()) { avisar(fala('Escreva o que eu faço.')); return false }
  return mudar([{ op: 'tar+', tarefa: { id: novoId('t'), texto, itens: sel.map((i) => i.id), pagina: sel.length ? V.pagina : null, livro: livro().id, estado: 'fila' } }])
}
function pedir() { if (V.amplo) { $('#pedido')?.focus() } else { V.aberto = 'pedir'; desenhar() } }
function acrescentar(itens) { if (mudar(itens.map((item) => ({ op: 'item+', pagina: V.pagina, item })))) { V.sel = new Set(itens.map((i) => i.id)); V.aberto = null; desenhar() } }
function novo(tipo, campos = {}) {
  const m = { nota: { w: 240, h: 160, texto: '', titulo: '', papel: 'papel' }, titulo: { w: 720, h: 60, texto: fala('Título'), detalhe: '' }, grafico: { w: 260, h: 220, titulo: fala('Gráfico'), forma: 'barras', dados: [[fala('Item {n}', { n: 1 }), 3], [fala('Item {n}', { n: 2 }), 2], [fala('Item {n}', { n: 3 }), 1]] }, cores: { w: 480, h: 48, nome: fala('Cores'), cores: ['#24315c', '#3f7d80', '#c4472e', '#ffc861', '#f2e7cf'] } }[tipo]
  const c = centro(), d = (pagina().itens.length % 6) * 14, item = { id: novoId('q'), tipo, ...m, x: Math.round(c.x - m.w / 2 + d), y: Math.round(c.y - m.h / 2 + d), ...campos }
  acrescentar([item])
  if ((tipo === 'nota' || tipo === 'titulo') && !campos.texto) { V.editando = item.id; desenhar() }
}
const copia = (itens, dx, dy) => itens.map((i) => ({ ...structuredClone(i), id: novoId('q'), x: i.x + dx, y: i.y + dy }))
function duplicar() { const s = escolhidos(); if (s.length) acrescentar(copia(s, 24, 24)) }
function apagar() {
  const s = escolhidos()
  if (!s.length) return
  V.sel.clear(); V.aberto = null
  if (mudar(s.map((i) => ({ op: 'item-', id: i.id })))) avisar(s.length > 1 ? fala('{n} quadros apagados.', { n: s.length }) : fala('Quadro apagado.'), desfazer, fala('Desfazer'))
}
// mosaico: enche linhas da mesma largura, sem buraco
function arrumar(sel) {
  const topo = sel.filter((i) => i.tipo === 'titulo'), base = sel.filter((i) => i.tipo === 'cores'), meio = sel.filter((i) => i.tipo !== 'titulo' && i.tipo !== 'cores').sort((a, b) => (Math.abs(a.y - b.y) > Math.min(a.h, b.h) / 2 ? a.y - b.y : a.x - b.x))
  const c = caixa(sel), V8 = 8, L = Math.max(640, Math.min(1400, Math.round(Math.sqrt(meio.reduce((s, i) => s + i.w * i.h, 0) * 1.7) || c.w))), ops = []
  const por = (i, x, y, w, h) => ops.push({ op: 'item~', id: i.id, campos: { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) } })
  let y = c.y
  for (const i of topo) { por(i, c.x, y, L, i.h); y += i.h + 12 }
  const alvo = Math.max(170, Math.min(420, L / 3.4))
  for (let k = 0; k < meio.length;) {
    let soma = 0, n = 0
    while (k + n < meio.length) { const p = meio[k + n].w / meio[k + n].h; soma += p; n++; if ((L - V8 * (n - 1)) / soma <= alvo) break }
    // sobra um sozinho no fim? puxa pra esta linha
    if (meio.length - (k + n) === 1 && n < 5) { soma += meio[k + n].w / meio[k + n].h; n++ }
    const h = Math.min((L - V8 * (n - 1)) / soma, alvo * 1.7), sobra = (L - V8 * (n - 1)) / (soma * h)
    let x = c.x
    for (let j = 0; j < n; j++) { const i = meio[k + j], w = (i.w / i.h) * h * sobra; por(i, x, y, w, h); x += w + V8 }
    y += h + V8; k += n
  }
  for (const i of base) { por(i, c.x, y, L, i.h); y += i.h + V8 }
  if (mudar(ops) && !V.livre) encaixar()
}
async function tirarCores(i) {
  try {
    let im
    try { im = await createImageBitmap(await (await fetch(foto(i))).blob()) } catch { im = new Image(); im.src = foto(i); await im.decode() }
    const n = 56, c = el('canvas', { width: n, height: n }), x = c.getContext('2d', { willReadFrequently: true })
    x.drawImage(im, 0, 0, n, n)
    const d = x.getImageData(0, 0, n, n).data, px = []
    for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 128) px.push([d[k], d[k + 1], d[k + 2]])
    if (!px.length) throw new Error('sem cor')
    const luz = (p) => p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11, viva = (p) => Math.max(...p) - Math.min(...p), dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
    px.sort((a, b) => luz(a) - luz(b))
    const cs = [0.06, 0.3, 0.55, 0.8, 0.97].map((q) => [...px[Math.floor(q * (px.length - 1))]]); cs.push([...px.reduce((a, b) => (viva(b) > viva(a) ? b : a))])
    for (let r = 0; r < 10; r++) { const s = cs.map(() => [0, 0, 0, 0]); for (const p of px) { let m = 0; for (let k = 1; k < cs.length; k++) if (dist(p, cs[k]) < dist(p, cs[m])) m = k; s[m][0] += p[0]; s[m][1] += p[1]; s[m][2] += p[2]; s[m][3]++ } s.forEach((q, k) => { if (q[3]) cs[k] = [q[0] / q[3], q[1] / q[3], q[2] / q[3]] }) }
    const fica = []
    for (const q of cs) if (!fica.some((f) => dist(f, q) < 260)) fica.push(q)
    const cores = fica.sort((a, b) => luz(a) - luz(b)).map((q) => '#' + q.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''))
    acrescentar([{ id: novoId('q'), tipo: 'cores', nome: fala('Cores de {nome}', { nome: i.legenda || fala('imagem') }), cores, x: i.x, y: i.y + i.h + 8, w: i.w, h: 44 }])
  } catch { avisar(fala('Não consegui ler as cores dessa imagem.')) }
}
async function porImagens(arquivos, em) {
  const lista = [...arquivos].filter((a) => a.type.startsWith('image/'))
  if (!lista.length) return avisar(fala('Só aceito imagem: PNG, JPG, GIF, WebP, AVIF ou SVG.'))
  if (lista.length > 1) avisar(fala('Guardando {n} imagens…', { n: lista.length }))
  const p = em || centro(), itens = []
  let x = p.x, y = p.y, alto = 0
  for (const a of lista) {
    try {
      const url = URL.createObjectURL(a), im = new Image()
      im.src = url
      await im.decode().catch(() => {})
      const r = (im.naturalWidth || 4) / (im.naturalHeight || 3); URL.revokeObjectURL(url)
      const arquivo = await subirImagem(L, a)
      const h = lista.length > 1 ? 240 : Math.round(Math.min(480, 420 / r)), w = Math.round(h * r)
      if (itens.length && x + w > p.x + 1100) { x = p.x; y += alto + 8; alto = 0 }
      itens.push({ id: novoId('q'), tipo: 'imagem', arquivo, legenda: /^(image|imagem|colada|screenshot|captura)/i.test(a.name || '') ? '' : a.name.replace(/\.[^.]*$/, '').replace(/[-_]+/g, ' ').slice(0, 80), detalhe: '', x: Math.round(em || lista.length > 1 ? x : x - w / 2), y: Math.round(em || lista.length > 1 ? y : y - h / 2), w, h })
      x += w + 8; alto = Math.max(alto, h)
    } catch (e) { avisar((a.name || fala('A imagem')) + ': ' + e.message) }
  }
  const primeira = !pagina().itens.length
  if (itens.length) { acrescentar(itens); if (primeira || lista.length > 1) encaixar() }
}

// ---------- mouse e dedo ----------
const dedos = new Map()
palco.addEventListener('pointerdown', (e) => {
  if (!S || e.target.closest('.flut, .vazio, textarea')) return
  dedos.set(e.pointerId, e)
  if (dedos.size === 2) { const [a, b] = [...dedos.values()]; arrasto = { tipo: 'pinca', d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; return }
  if (document.activeElement?.matches('input, textarea, select')) document.activeElement.blur()
  V.holofote = false
  const canto = e.target.dataset?.canto, id = e.target.closest('.q')?.dataset.id, solta = V.ferramenta === 'mao' || V.espaco || e.button === 1 || (e.pointerType === 'touch' && !id && !canto)
  if (e.button === 2) return
  const base = { px: e.clientX, py: e.clientY, id: e.pointerId, moveu: false }
  if (solta) { e.preventDefault(); arrasto = { ...base, tipo: 'andar', v: { ...V.vista }, limpa: !id && e.pointerType === 'touch' }; palco.classList.add('puxando'); palco.setPointerCapture(e.pointerId); return }
  if (canto) { const i = escolhidos()[0]; arrasto = { ...base, tipo: 'tamanho', canto, de: { ...i }, item: i }; e.preventDefault(); return }
  if (id) {
    if (e.shiftKey) { V.sel.has(id) ? V.sel.delete(id) : V.sel.add(id) } else if (!V.sel.has(id)) V.sel = new Set([id])
    if (V.aberto === 'pedir' || V.aberto === 'editar') V.aberto = null
    const sel = escolhidos()
    arrasto = { ...base, tipo: 'mover', itens: sel.map((i) => ({ ...i })), alvo: id }
    desenhar()
    return
  }
  if (!e.shiftKey) V.sel.clear()
  if (V.aberto) V.aberto = null
  arrasto = { ...base, tipo: 'laco', antes: new Set(V.sel) }
  desenhar()
})
addEventListener('pointermove', (e) => {
  if (dedos.has(e.pointerId)) dedos.set(e.pointerId, e)
  const a = arrasto
  if (!a) return
  if (a.tipo === 'pinca') {
    if (dedos.size < 2) return
    const [p, q] = [...dedos.values()], d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY), x = (p.clientX + q.clientX) / 2, y = (p.clientY + q.clientY) / 2
    V.vista.x += x - a.x; V.vista.y += y - a.y
    zoom(d / a.d, x, y, false); Object.assign(a, { d, x, y })
    return
  }
  if (e.pointerId !== a.id) return
  const sx = e.clientX - a.px, sy = e.clientY - a.py
  if (!a.moveu) { if (Math.hypot(sx, sy) < 3) return; a.moveu = true; try { palco.setPointerCapture(e.pointerId) } catch {} }
  const z = V.vista.z, dx = sx / z, dy = sy / z
  if (a.tipo === 'andar') { V.vista = { ...a.v, x: a.v.x + sx, y: a.v.y + sy }; V.livre = true; mundo.classList.remove('macio'); return desenharVista() }
  if (a.tipo === 'mover') {
    let mx = dx, my = dy
    if (e.shiftKey) Math.abs(dx) > Math.abs(dy) ? (my = 0) : (mx = 0)
    a.guias = []
    if (!e.altKey) {
      const c = { x: Math.min(...a.itens.map((i) => i.x)) + mx, y: Math.min(...a.itens.map((i) => i.y)) + my }
      c.w = Math.max(...a.itens.map((i) => i.x + i.w)) + mx - c.x; c.h = Math.max(...a.itens.map((i) => i.y + i.h)) + my - c.y
      const fora = pagina().itens.filter((i) => !V.sel.has(i.id)), perto = 6 / z
      const gruda = (pontos, linhas) => { let m = null; for (const p of pontos) for (const l of linhas) { const d = l - p; if (Math.abs(d) < perto && (!m || Math.abs(d) < Math.abs(m.d))) m = { d, l } } return m }
      const X = gruda([c.x, c.x + c.w / 2, c.x + c.w], fora.flatMap((i) => [i.x, i.x + i.w / 2, i.x + i.w, i.x + i.w + 8])) || gruda([c.x + c.w + 8], fora.map((i) => i.x))
      const Y = gruda([c.y, c.y + c.h / 2, c.y + c.h], fora.flatMap((i) => [i.y, i.y + i.h / 2, i.y + i.h, i.y + i.h + 8])) || gruda([c.y + c.h + 8], fora.map((i) => i.y))
      if (X) { mx += X.d; a.guias.push({ x: X.l }) }
      if (Y) { my += Y.d; a.guias.push({ y: Y.l }) }
    }
    a.geo = new Map(a.itens.map((i) => [i.id, { x: Math.round(i.x + mx), y: Math.round(i.y + my), w: i.w, h: i.h }]))
  } else if (a.tipo === 'tamanho') {
    const o = a.de, esq = a.canto[1] === 'w', cima = a.canto[0] === 'n', prop = (o.tipo === 'imagem') !== e.shiftKey
    const w = Math.max(32, o.w + (esq ? -dx : dx)), h = prop ? (w * o.h) / o.w : Math.max(24, o.h + (cima ? -dy : dy))
    a.geo = new Map([[o.id, { x: Math.round(esq ? o.x + o.w - w : o.x), y: Math.round(cima ? o.y + o.h - h : o.y), w: Math.round(w), h: Math.round(h) }]])
  } else if (a.tipo === 'laco') {
    a.laco = { x: Math.min(a.px, e.clientX), y: Math.min(a.py, e.clientY), w: Math.abs(sx), h: Math.abs(sy) }
    const p = noMundo(a.laco.x, a.laco.y), q = noMundo(a.laco.x + a.laco.w, a.laco.y + a.laco.h)
    V.sel = new Set([...a.antes, ...pagina().itens.filter((i) => i.x < q.x && i.x + i.w > p.x && i.y < q.y && i.y + i.h > p.y).map((i) => i.id)])
  }
  desenharMundo(); desenharSobre(); if (a.tipo !== 'laco') desenharPaineis()
})
function soltar(e) {
  dedos.delete(e.pointerId)
  const a = arrasto
  if (!a) return
  if (a.tipo === 'pinca') { if (!dedos.size) arrasto = null; return }
  if (e.pointerId !== a.id) return
  arrasto = null
  palco.classList.remove('puxando')
  if (a.tipo === 'andar') { if (!a.moveu && a.limpa) V.sel.clear(); return desenhar() }
  if (a.geo && e.type !== 'pointercancel') {
    const ops = []
    for (const [id, g] of a.geo) { const i = acharItem(S.board, id)?.item; if (i && (i.x !== g.x || i.y !== g.y || i.w !== g.w || i.h !== g.h)) ops.push({ op: 'item~', id, campos: g }) }
    if (ops.length) return void mudar(ops)
  }
  if (a.tipo === 'mover' && !a.moveu && !e.shiftKey && V.sel.size > 1) V.sel = new Set([a.alvo])
  desenhar()
}
addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar)
palco.addEventListener('dblclick', (e) => {
  if (e.target.closest('.flut, .vazio, textarea')) return
  const id = e.target.closest('.q')?.dataset.id
  if (!id) { const p = noMundo(e.clientX, e.clientY); return novo('nota', { x: Math.round(p.x - 120), y: Math.round(p.y - 40) }) }
  const i = acharItem(S.board, id)?.item
  if (!i) return
  if (i.tipo === 'nota' || i.tipo === 'titulo') { V.editando = id; V.sel = new Set([id]) } else if (!V.amplo) V.aberto = 'editar'
  desenhar()
})
palco.addEventListener('wheel', (e) => {
  if (e.target.closest('.flut')) return
  e.preventDefault()
  const k = e.deltaMode === 1 ? 18 : 1
  if (e.ctrlKey || e.metaKey) return zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * k)) * 0.01), e.clientX, e.clientY, false)
  const [dx, dy] = e.shiftKey && !e.deltaX ? [e.deltaY * k, 0] : [e.deltaX * k, e.deltaY * k]
  V.vista = { ...V.vista, x: V.vista.x - dx, y: V.vista.y - dy }; V.livre = true
  mundo.classList.remove('macio'); desenharVista()
}, { passive: false })

// ---------- teclado, colar e soltar arquivo ----------
const escrevendo = (e) => e.target.closest?.('input, textarea, select')
addEventListener('keydown', (e) => {
  if (!S || escrevendo(e)) return
  const cmd = e.ctrlKey || e.metaKey, t = e.key.toLowerCase(), emBotao = e.target.closest?.('button')
  const faz = (f) => { e.preventDefault(); f() }
  if (e.key === ' ' && !emBotao) { e.preventDefault(); if (!V.espaco) { V.espaco = true; palco.classList.add('mao') } return }
  if (cmd && t === 'z') return faz(e.shiftKey ? refaz : desfazer)
  if (cmd && t === 'y') return faz(refaz)
  if (cmd && t === 'd') return faz(duplicar)
  if (cmd && t === 'a') return faz(() => { V.sel = new Set(pagina().itens.map((i) => i.id)); desenhar() })
  if (cmd && (t === '=' || t === '+')) return faz(() => zoom(1.25))
  if (cmd && t === '-') return faz(() => zoom(0.8))
  if (cmd && t === '0') return faz(() => zoom(1 / V.vista.z))
  if (cmd || e.altKey) return
  if (e.key === 'Delete' || e.key === 'Backspace') return faz(apagar)
  if (e.key === 'Escape') return faz(() => { if (V.aberto) V.aberto = null; else V.sel.clear(); desenhar() })
  if (e.key === 'Enter' && !emBotao) { const id = e.target.closest?.('.q')?.dataset.id; if (id) return faz(() => { V.sel = new Set([id]); const i = acharItem(S.board, id).item; if (i.tipo === 'nota' || i.tipo === 'titulo') V.editando = id; desenhar() }) }
  const seta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
  if (seta && V.sel.size) { const n = e.shiftKey ? 10 : 1; return faz(() => mudar(escolhidos().map((i) => ({ op: 'item~', id: i.id, campos: { x: i.x + seta[0] * n, y: i.y + seta[1] * n } })), { juntar: 'seta' + [...V.sel].join() })) }
  if (emBotao) return
  const atalho = { v: () => { V.ferramenta = 'mover'; desenhar() }, h: () => { V.ferramenta = 'mao'; desenhar() }, t: () => novo('titulo'), n: () => novo('nota'), i: () => $('#escolher').click(), 1: () => encaixar(), 2: () => V.sel.size && encaixar(true, escolhidos()) }[t]
  if (atalho) faz(atalho)
})
addEventListener('keyup', (e) => { if (e.key === ' ') { V.espaco = false; palco.classList.toggle('mao', V.ferramenta === 'mao') } })
addEventListener('blur', () => { V.espaco = false })
const MARCA = 'moodboard-quadros:'
for (const nome of ['copy', 'cut']) addEventListener(nome, (e) => { if (!S || escrevendo(e) || !V.sel.size || String(getSelection())) return; e.preventDefault(); e.clipboardData.setData('text/plain', MARCA + JSON.stringify(escolhidos())); if (nome === 'cut') apagar() })
addEventListener('paste', (e) => {
  if (!S || escrevendo(e)) return
  const fs = [...(e.clipboardData?.files || [])], t = e.clipboardData?.getData('text/plain') || ''
  if (fs.length) { e.preventDefault(); return void porImagens(fs) }
  if (!t.trim()) return
  e.preventDefault()
  if (t.startsWith(MARCA)) { try { const its = JSON.parse(t.slice(MARCA.length)), c = centro(), x = Math.min(...its.map((i) => i.x)), y = Math.min(...its.map((i) => i.y)), mesma = its.some((i) => pagina().itens.some((q) => q.id === i.id)); acrescentar(copia(its, mesma ? 24 : c.x - x - 100, mesma ? 24 : c.y - y - 100)) } catch { avisar(fala('Não consegui colar esses quadros.')) } return }
  const cores = t.match(/#[0-9a-f]{6}\b/gi)
  if (cores && t.replace(/#[0-9a-f]{6}\b/gi, '').replace(/[\s,;]+/g, '') === '') return novo('cores', { cores: cores.map((c) => c.toLowerCase()).slice(0, 24) })
  novo('nota', { texto: t.trim().slice(0, 8000), h: Math.min(520, 90 + Math.ceil(t.length / 24) * 26) })
})
let entrou = 0
addEventListener('dragenter', (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { entrou++; palco.classList.add('soltar') } })
addEventListener('dragleave', () => { entrou = Math.max(0, entrou - 1); if (!entrou) palco.classList.remove('soltar') })
addEventListener('dragover', (e) => e.preventDefault())
addEventListener('drop', (e) => { e.preventDefault(); entrou = 0; palco.classList.remove('soltar'); if (S && e.dataTransfer.files.length) porImagens(e.dataTransfer.files, noMundo(e.clientX, e.clientY)); else if (S) avisar(fala('Salve a imagem no computador e arraste o arquivo.')) })
$('#escolher').addEventListener('change', (e) => { porImagens(e.target.files); e.target.value = '' })
addEventListener('resize', () => { if (!S) return; V.amplo = V.querAmplo && cabe(); document.body.classList.toggle('amplo', V.amplo); if (!V.livre) encaixar(false); desenhar() })
for (const n of ['pagehide', 'blur']) addEventListener(n, () => { if (S) L.guardar(S, true) })
document.addEventListener('visibilitychange', () => { if (!S) return; if (document.hidden) L.guardar(S, true); else olharClaude() })

// ---------- ligar ----------
function acertarVista() {
  if (!S.board.paginas.some((p) => p.id === V.pagina)) { const g = guarda.ler('pagina'); V.pagina = S.board.paginas.some((p) => p.id === g) ? g : (doLivro(guarda.ler('livro'))[0] || S.board.paginas[0]).id; V.sel.clear(); V.livre = false; encaixar(false) }
  const vivos = new Set(pagina().itens.map((i) => i.id))
  V.sel = new Set([...V.sel].filter((id) => vivos.has(id)))
  if (V.editando && !vivos.has(V.editando)) V.editando = null
}
let apagaLuz = null
function acender(t) {
  // mostra o quadro da tarefa e escurece o resto por uns segundos
  const a = acharItem(S.board, t.itens[0] || '')
  if (!a || arrasto || V.editando || document.activeElement?.matches('input, textarea')) return
  V.sel.clear(); V.holofote = true
  if (a.pagina.id !== V.pagina) irPara(a.pagina.id); else { if (!V.livre) encaixar(); desenhar() }
  clearTimeout(apagaLuz)
  apagaLuz = setTimeout(() => { V.holofote = false; desenhar() }, 7000)
}
// algo mudou fora daqui: outra aba, outra pessoa ou o Claude
function chegou(estado, antes) {
  acertarVista()
  desenhar()
  const era = new Map(antes.tarefas.map((t) => [t.id, t.estado]))
  for (const t of S.fila.tarefas) {
    const e = era.get(t.id)
    if (!e || e === t.estado) continue
    const l = livroDaTarefa(S.board, t)
    if (e === 'fila' && l.espera) esperar(l, 0)
    if (l !== livro()) { // livro de fora só avisa: não tira a pessoa de onde ela está
      if (t.estado === 'feito' || t.estado === 'erro') avisar(fala(t.estado === 'feito' ? fala('Pronto em "{nome}": {x}') : fala('Deu erro em "{nome}": {x}'), { nome: l.nome, x: t.texto.slice(0, 80) }), () => { abrirLivro(l.id); V.aberto = 'fila'; desenhar() }, fala('Ver'))
      continue
    }
    if (t.estado === 'fazendo') { avisar(fala('Fazendo agora: {x}', { x: t.texto.slice(0, 80) })); acender(t) } else if (t.estado === 'feito') avisar(fala('Pronto: {x}', { x: t.texto.slice(0, 80) })); else if (t.estado === 'erro') avisar(fala('Deu erro: {x}', { x: (t.resumo || t.texto).slice(0, 120) }))
  }
}
const RECADO = {
  demora: 'O board está demorando pra abrir. Continuo tentando.', voltou: 'Ligação de volta. Tudo salvo.', falhou: 'Sem ligação. Guardei a mudança aqui e tento de novo.',
  cheio: 'O board encheu e não salva mais. Apague quadros ou tarefas antigas.', 'so-ler': 'Você só pode ver este board.', caiu: 'O board perdeu o acesso ao que está salvo. Abra de novo.',
}
document.documentElement.lang = idioma() === 'pt' ? 'pt-BR' : 'en'
const inicio = el('div.flut.aviso', {}, fala('Abrindo o board…'))
const mostraInicio = setTimeout(() => avisos.append(inicio), 500)
{
  const g = guarda.ler('amplo')
  V.querAmplo = g === null ? innerWidth >= 1180 : g === '1'
  V.amplo = V.querAmplo && cabe()
  V.recuo = guarda.ler('recuo') === '1'
  document.body.classList.toggle('recuo', V.recuo)
  document.body.classList.toggle('amplo', V.amplo)
}
ligar({ nome: 'Moodboard', aoChegar: chegou, aoAvisar: (q) => { if (q === 'claude') { if (L) { olharClaude(); desenharVistaPro() } } else avisar(fala(RECADO[q])) } }).then((l) => {
  L = l; S = l.S
  clearTimeout(mostraInicio); inicio.remove()
  acertarVista(); encaixar(false); desenhar(); olharClaude()
  setInterval(() => { if (!document.hidden) olharClaude() }, 20000)
  if (livro().espera > Date.now()) setTimeout(desenhar, Math.min(ESPERA, livro().espera - Date.now()) + 50)
  if (l.soMemoria) avisar(fala('Aqui eu não consigo salvar. Entre na sua conta e abra de novo.'))
}).catch((e) => { clearTimeout(mostraInicio); inicio.textContent = fala('Não consegui abrir o board. Feche e abra de novo.'); avisos.append(inicio); console.error(e) })
