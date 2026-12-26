// Screen language. Portuguese is the source text, English comes from this table.
// config/board.idioma: 'auto' (follows the browser), 'pt' or 'en'.
export const IDIOMAS = ['auto', 'pt', 'en']

const doNavegador = () => ((globalThis.navigator?.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en')
let atual = doNavegador()
export const definirIdioma = (v) => { atual = v === 'pt' || v === 'en' ? v : doNavegador() }
export const idioma = () => atual

/** fala('Livro {n}', { n: 2 }) gives "Livro 2" or "Book 2". */
export function fala(texto, valores) {
  const base = atual === 'en' ? EN[texto] ?? texto : texto
  return valores ? base.replace(/\{(\w+)\}/g, (tudo, k) => (k in valores ? String(valores[k]) : tudo)) : base
}

export const EN = {
  // items
  'Imagem': 'Image', 'Nota': 'Note', 'Título': 'Title', 'Gráfico': 'Chart', 'Cores': 'Colors', 'Texto': 'Text', 'Legenda': 'Caption', 'Nome': 'Name', 'Linha': 'Row',
  'Barras': 'Bars', 'Pilha': 'Stack', 'Larg.': 'Width', 'Alt.': 'Height', 'Papel da nota': 'Note paper', 'Papel {p}': 'Paper {p}', 'Item {n}': 'Item {n}',
  'Por que está aqui': 'Why it is here', 'Ex.: a luz dessa janela': 'E.g. the light in this window', 'Detalhe à direita': 'Detail on the right',
  'Nome da linha {n}': 'Name of row {n}', 'Valor da linha {n}': 'Value of row {n}', 'Tirar linha': 'Remove row',
  'Cor {n}, {c}': 'Color {n}, {c}', 'Cor nova': 'New color', 'Tirar a cor {c}': 'Remove color {c}', 'Cores de {nome}': 'Colors from {nome}', 'imagem': 'image',
  'Pra frente': 'To front', 'Pra trás': 'To back', '{n} quadros': '{n} items', 'Texto do quadro': 'Item text',
  'Lampião': 'Lantern', 'Céu': 'Sky', 'Tinta': 'Ink',
  'Recuar o painel': 'Collapse panel', 'Mostrar o painel': 'Show panel',
  // toolbar
  'Ferramentas': 'Tools', 'Mover quadros (V)': 'Move items (V)', 'Andar pelo board (H ou espaço)': 'Pan the board (H or space)', 'Imagem (I)': 'Image (I)', 'Nota (N)': 'Note (N)', 'Título (T)': 'Title (T)',
  'Desfazer': 'Undo', 'Desfazer (Ctrl+Z)': 'Undo (Ctrl+Z)', 'Refazer (Ctrl+Shift+Z)': 'Redo (Ctrl+Shift+Z)', 'Diminuir zoom': 'Zoom out', 'Aumentar zoom': 'Zoom in', 'Mostrar tudo': 'Show all', 'Mostrar tudo (1)': 'Show all (1)',
  'Nada pra desfazer.': 'Nothing to undo.', 'Nada pra refazer.': 'Nothing to redo.',
  'Pedir pro Claude': 'Ask Claude', 'Escrever': 'Write', 'Editar': 'Edit', 'Duplicar': 'Duplicate', 'Apagar': 'Delete', 'Arrumar em mosaico': 'Tidy into a mosaic',
  'Usar como capa da página': 'Use as page cover', 'Virou a capa da página.': 'Now the page cover.', 'Tirar as cores': 'Pick its colors', 'Tirar as cores da imagem': 'Pick colors from the image',
  // pages and books
  'Página': 'Page', 'Página {n}': 'Page {n}', 'Página nova': 'New page', 'Páginas': 'Pages', 'Livro': 'Book', 'Livro {n}': 'Book {n}', 'Livro: {nome}': 'Book: {nome}', 'Livro novo': 'New book', 'Livros': 'Books', 'Sem livro': 'No book',
  'Livro {nome}. Trocar ou criar': 'Book {nome}. Switch or create', 'Clique de novo para opções': 'Click again for options', '{nome}. Clique de novo para opções': '{nome}. Click again for options',
  'O Claude está em outro livro': 'Claude is in another book', 'O Claude está neste livro': 'Claude is in this book', 'O Claude está neste livro. Aperte Parar antes de apagar.': 'Claude is in this book. Press Stop before deleting it.',
  'Mudar o nome': 'Rename', 'Mudar o nome do livro': 'Rename book', 'Nome da página': 'Page name', 'Nome do livro': 'Book name', 'Livro pra antes': 'Move book up', 'Livro pra depois': 'Move book down', 'Apagar livro': 'Delete book',
  'Mover pra antes': 'Move earlier', 'Mover pra depois': 'Move later', 'Apagar página': 'Delete page', 'Mover pro livro': 'Move to book',
  'Página "{nome}" apagada.': 'Page "{nome}" deleted.', 'Página foi pro livro "{nome}".': 'Page moved to book "{nome}".',
  'Livro "{nome}" apagado, com 1 página.': 'Book "{nome}" deleted, with 1 page.', 'Livro "{nome}" apagado, com {n} páginas.': 'Book "{nome}" deleted, with {n} pages.',
  'Esconder os painéis': 'Hide the panels', 'Abrir os painéis': 'Open the panels', 'Voltar': 'Back', 'Quadro e fila': 'Item and queue',
  // board settings
  'Fundo, letra e opções do board': 'Board background, font and options', 'Nome do board': 'Board name', 'Fundo': 'Background', 'Noite': 'Night', 'Musgo': 'Moss', 'Papel': 'Paper', 'Grafite': 'Graphite',
  'Letra dos títulos': 'Title font', 'Limpa': 'Clean', 'De conto': 'Storybook', 'Idioma': 'Language', 'Automático': 'Automatic',
  'Como o Claude trabalha': 'How Claude works',
  'Um agente por livro': 'One agent per book', 'Os livros andam ao mesmo tempo. Gasta mais do seu plano.': 'Books run at the same time. Uses more of your plan.',
  'Modelo automático por tarefa': 'Pick the model per task', 'Tarefa grande usa o modelo mais forte, tarefa simples usa um leve.': 'Big tasks use the strongest model, simple ones a light one.',
  'Separar referências': 'Split references', 'Cada referência vem em Design, Mecânica e Resumo.': 'Each reference comes as Design, Mechanics and Summary.',
  'Nota "O que eu gostei"': '"What I liked" note', 'Cada referência ganha uma nota vazia pra você escrever.': 'Each reference gets an empty note for you to fill in.',
  'Cole imagem, texto ou cores com Ctrl+V. Segure Shift pra escolher vários. Espaço anda pelo board.': 'Paste images, text or colors with Ctrl+V. Hold Shift to pick several. Space pans the board.',
  // queue
  'Fila': 'Queue', '{n} na fila': '{n} in queue', 'Na fila': 'In queue', 'Fazendo': 'Working', 'Fazendo agora': 'Working on it', 'Feito': 'Done', 'Deu erro': 'Failed', 'Rodando a última': 'Running the last one', 'Fila vazia': 'Queue is empty',
  'Rodar': 'Run', 'Enviando': 'Sending', 'Enviado': 'Sent', 'Parar': 'Stop', 'Parando': 'Stopping', 'O Claude para depois desta tarefa.': 'Claude stops after this task.',
  'O pedido já foi. Esperando o Claude pegar.': 'Already sent. Waiting for Claude to pick it up.',
  'Confira o pedido na conversa e aperte enviar.': 'Check the request in the chat and press send.',
  'Fila do livro "{nome}" enviada. A resposta vem no comentário do board.': 'Queue for book "{nome}" sent. The reply comes in the board comment.',
  'Preciso da sua permissão pra comentar no board. Aperte Rodar de novo e permita.': 'I need your permission to comment on the board. Press Run again and allow it.',
  'Não chegou no Claude ({a}, {b}).': 'It did not reach Claude ({a}, {b}).', 'Copiar pedido': 'Copy request', 'Copiado. Cole na conversa do projeto.': 'Copied. Paste it in the project chat.',
  'Peça na conversa: "rode a fila do Moodboard".': 'Ask in the chat: "run the Moodboard queue".',
  'O Claude está nesta fila': 'Claude is on this queue', 'Rodar manda a fila pra conversa ao lado.': 'Run sends the queue to the chat next to this.', 'Rodar manda a fila pro Claude.': 'Run sends the queue to Claude.', 'Rodar manda a fila pro agente deste livro.': 'Run sends the queue to this book\'s agent.',
  'Sem Claude ouvindo. Peça na conversa: "roda a fila".': 'No Claude listening. Ask in the chat: "run the queue".',
  'Quando rodar': 'When running', 'Tudo num pedido só': 'All in one request', 'Uma por vez, até acabar': 'One at a time, to the end',
  'Tarefa sem quadro': 'Task with no item', 'Pôr na fila': 'Add to queue', 'Limpar as feitas': 'Clear done', 'Tarefas feitas saíram da lista.': 'Done tasks cleared.',
  'Texto da tarefa': 'Task text', 'Passar na frente': 'Move up', 'Deixar pra depois': 'Move down', 'Mudar o texto': 'Edit text', 'Tirar da fila': 'Remove from queue', 'Devolver pra fila': 'Back to queue', 'De novo': 'Run again', 'Tirar da lista': 'Remove from list', 'Tarefa tirada.': 'Task removed.', 'Ver o quadro da tarefa': 'See the task item',
  'O que eu faço com eles?': 'What should I do with them?', 'O que eu faço com esse quadro?': 'What should I do with this item?', 'O que eu faço com esses {n} quadros?': 'What should I do with these {n} items?', 'O que eu faço com "{nome}"?': 'What should I do with "{nome}"?',
  'Ex.: usa essa luz no menu': 'E.g. use this light in the menu', 'Ex.: usa essa luz no menu do jogo': 'E.g. use this light in the game menu', 'Escreva o que eu faço.': 'Write what I should do.',
  'Fazendo agora: {x}': 'Working on: {x}', 'Pronto: {x}': 'Done: {x}', 'Deu erro: {x}': 'Failed: {x}', 'Pronto em "{nome}": {x}': 'Done in "{nome}": {x}', 'Deu erro em "{nome}": {x}': 'Failed in "{nome}": {x}', 'Ver': 'See',
  // empty board and example
  'Comece por uma imagem': 'Start with an image', 'Cole com Ctrl+V, arraste um arquivo pra cá ou escolha uma opção.': 'Paste with Ctrl+V, drag a file here or pick an option.', 'Escolher imagem': 'Choose image', 'Escrever nota': 'Write a note', 'Ver um exemplo': 'See an example',
  'Este é um exemplo. Mexa à vontade.': 'This is an example. Play with it.', 'Tirar': 'Remove', 'Não consegui abrir o exemplo.': 'Could not open the example.',
  '{n} quadros apagados.': '{n} items deleted.', 'Quadro apagado.': 'Item deleted.',
  // images
  'Não consegui ler as cores dessa imagem.': 'Could not read the colors of this image.', 'Só aceito imagem: PNG, JPG, GIF, WebP, AVIF ou SVG.': 'Images only: PNG, JPG, GIF, WebP, AVIF or SVG.', 'Guardando {n} imagens…': 'Saving {n} images…', 'A imagem': 'The image',
  'Não consegui colar esses quadros.': 'Could not paste these items.', 'Salve a imagem no computador e arraste o arquivo.': 'Save the image to your computer and drag the file.',
  'você não pode pôr imagem neste board': 'you cannot add images to this board', 'aqui eu não consigo guardar imagem': 'images cannot be saved here', 'não consegui abrir essa imagem': 'could not open this image', 'não subiu. Tente de novo.': 'upload failed. Try again.', 'não consegui ler': 'could not read it',
  // connection
  'O board está demorando pra abrir. Continuo tentando.': 'The board is taking a while to open. Still trying.', 'Ligação de volta. Tudo salvo.': 'Back online. Everything saved.', 'Sem ligação. Guardei a mudança aqui e tento de novo.': 'Offline. Your change is kept here and I will try again.',
  'O board encheu e não salva mais. Apague quadros ou tarefas antigas.': 'The board is full and cannot save. Delete old items or tasks.', 'Você só pode ver este board.': 'You can only view this board.', 'O board perdeu o acesso ao que está salvo. Abra de novo.': 'The board lost access to its saved data. Open it again.',
  'Abrindo o board…': 'Opening the board…', 'Aqui eu não consigo salvar. Entre na sua conta e abra de novo.': 'Nothing can be saved here. Sign in and open it again.', 'Não consegui abrir o board. Feche e abra de novo.': 'Could not open the board. Close it and open it again.',
  // rules
  'mudança inválida': 'invalid change', 'op vazia': 'empty change', 'página não existe': 'page not found', 'livro não existe': 'book not found', 'quadro não existe': 'item not found', 'tarefa não existe': 'task not found',
  'livro inválido': 'invalid book', 'já existe um livro com esse id': 'a book with this id already exists', 'livros demais': 'too many books', 'o board precisa de um livro': 'the board needs a book', 'o livro ainda tem páginas': 'the book still has pages',
  'quadro inválido': 'invalid item', 'já existe um quadro com esse id': 'an item with this id already exists', 'página cheia': 'page is full', 'página inválida': 'invalid page', 'já existe uma página com esse id': 'a page with this id already exists', 'páginas demais': 'too many pages', 'quadro repetido na página nova': 'repeated item in the new page', 'o board precisa de uma página': 'the board needs a page',
  'tarefa vazia': 'empty task', 'já existe uma tarefa com esse id': 'a task with this id already exists', 'fila cheia': 'queue is full', 'op desconhecida': 'unknown change',
}
