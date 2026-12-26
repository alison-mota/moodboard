<div align="center">

![Moodboard: um gnomo dormindo na floresta. Ele dorme. A fila anda.](docs/banner-pt.jpg)

**Um quadro de ideias dentro do seu projeto no Claude.**<br>
Cole imagens, escreva o que quer e aperte Rodar. O Claude faz.

[Instalar](#instalar) · [Primeiro board](#seu-primeiro-board-em-5-minutos) · [Dúvidas](#dúvidas) · [English](README.en.md)

</div>

---

## O que é isso?

Sabe quando você junta prints, cores e ideias antes de começar algo? Isso é um moodboard.

Este aqui mora dentro do Claude. A diferença: **você clica numa imagem, escreve um pedido, e o Claude trabalha olhando pra ela.**

![Demonstração: clicar na imagem da vila, pedir o menu do jogo, apertar Rodar, ver o menu pronto e trocar pro livro da cafeteria](docs/demo-pt.gif)

<div align="center"><sub>O app de verdade, com o board de exemplo. A resposta do Claude foi simulada e acelerada.</sub></div>

## Antes e depois

| Sem o Moodboard | Com o Moodboard |
| --- | --- |
| "Usa aquela imagem que eu mandei ontem, a azul, não, a outra" | Clica na imagem e pede |
| Um pedido, espera, outro pedido, espera | Põe tudo na fila e vai tomar café |
| Referência perdida no meio da conversa | Tudo na página certa |

## Instalar

Você precisa de uma conta no Claude que crie artifacts. Não precisa saber programar.

### No Claude, pelo navegador ou app de computador

1. Abra [claude.ai/plugins](https://claude.ai/plugins).
2. Clique em **Add** e depois em **Add marketplace**.
3. Cole `alison-mota/moodboard` e confirme.
4. Escolha **Moodboard** e instale.

Os botões podem aparecer traduzidos.

### No Claude Code

```
/plugin install moodboard --marketplace alison-mota/moodboard
```

<details>
<summary>O comando não funcionou?</summary>

Versões mais antigas do Claude Code pedem duas linhas:

```
/plugin marketplace add alison-mota/moodboard
/plugin install moodboard@moodboard
```

</details>

## Seu primeiro board em 5 minutos

**1. Peça o board.** Abra um projeto no Claude e escreva:

> cria um moodboard aqui

Ele abre ao lado da conversa. Fica só na sua conta, e só você vê.

**2. Ponha uma imagem.** Copie uma imagem e cole com `Ctrl+V`. Sem ideia? Aperte **Ver um exemplo**.

**3. Faça um pedido.** Clique na imagem, depois em **Pedir pro Claude**. Escreva algo como "usa essas cores na minha página".

**4. Aperte Rodar.** O quadro acende enquanto o Claude trabalha. No fim, ele diz o que fez.

![O quadro aceso enquanto o Claude trabalha nele, com a fila à direita](docs/fazendo-pt.png)

Pronto. O gnomo nem acordou.

## Um livro pra cada projeto

Na esquerda ficam os **Livros**. Cada livro é um projeto separado, com as próprias páginas e a própria fila.

No exemplo há dois, que não têm nada a ver um com o outro: **Gnomos**, um jogo, e **Cafeteria**, uma marca. Clicou no outro, o board inteiro troca.

![O livro Cafeteria aberto, com outras páginas e outra fila. O livro Gnomos continua na lista](docs/livros-pt.png)

## O que dá pra dizer

Você pode clicar em tudo. Ou só falar:

| Diga | O que acontece |
| --- | --- |
| "abre o moodboard" | Abre o board do projeto |
| "põe essas 3 imagens na página Clima" | O Claude monta pra você |
| "roda a fila" | Faz as tarefas que estão esperando |
| "traz esse jogo como referência" | Pesquisa e põe no board |

## O que tem dentro

- **Quadros:** imagem, nota, título, gráfico e paleta de cores.
- **Páginas:** uma pra cada parte da ideia.
- **Livros:** um pra cada projeto, com a própria fila.
- **Fila:** tudo de uma vez, ou uma tarefa por vez até acabar. O **Parar** freia depois da tarefa atual.
- **Dois idiomas:** português e inglês.

<details>
<summary><b>Opções pra quem já pegou o jeito</b></summary>

Todas começam desligadas. Ficam no botão `...` do board.

| Opção | O que faz |
| --- | --- |
| Um agente por livro | Os livros andam ao mesmo tempo. Gasta mais do seu plano. |
| Modelo automático por tarefa | Tarefa grande usa o modelo mais forte. Tarefa simples usa um leve. |
| Separar referências | Cada referência vem em Design, Mecânica e Resumo. |
| Nota "O que eu gostei" | Cada referência ganha uma nota vazia pra você escrever. |

</details>

<details>
<summary><b>Atalhos</b></summary>

| Tecla | O que faz |
| --- | --- |
| `Ctrl+V` | Cola imagem, texto ou cores |
| Dois cliques | Escreve numa nota |
| `Shift` + clique | Escolhe vários |
| `Espaço` + arrastar | Anda pelo board |
| `Ctrl` + roda do mouse | Zoom |
| `1` | Mostra tudo |
| `Ctrl+Z` | Desfaz |

</details>

## Dúvidas

**Custa alguma coisa?**<br>
O Moodboard é grátis. O trabalho do Claude gasta do seu plano, como qualquer conversa.

**Quem vê meu board?**<br>
Só você, até você compartilhar. Quem abrir um board compartilhado pode ler o que está nele.

**Vocês recebem meus dados?**<br>
Não. O plugin não tem servidor nem rastreio. Tudo fica na sua conta do Claude.

**Apertei Rodar e nada aconteceu.**<br>
O Claude precisa estar com a conversa do projeto aberta. Escreva nela "roda a fila".

**O Claude pode apagar ou publicar algo sozinho?**<br>
O plugin manda ele perguntar antes de tarefa que apaga, publica, gasta dinheiro ou manda mensagem.

**Posso ter um board por projeto?**<br>
Sim. E dentro de um board dá pra ter vários livros, um pra cada assunto.

**Por que um gnomo?**<br>
Porque alguém tinha que dormir enquanto o Claude trabalha.

## O que ele roda, manda e guarda

- O board é um artifact privado na sua conta, com um banco de dados próprio.
- **Rodar** manda a fila pro Claude por um comentário no board ou uma mensagem na conversa.
- O navegador guarda só preferências de tela, como a última página aberta.
- Sem hooks, sem servidor, sem baixar nada de fora.

## Quer mexer no código?

A página é JavaScript puro, em `skills/moodboard/site`. Os testes rodam no Chrome:

```bash
cd tests
npm install playwright
npx playwright install chromium
node board.mjs
```

Achou um defeito? [Abra uma issue](https://github.com/alison-mota/moodboard/issues).

## Licença

[PolyForm Noncommercial 1.0.0](LICENSE). Em português claro:

- **Pode:** usar, copiar, mudar e compartilhar de graça, pra uso pessoal, estudo, ONG, escola e governo.
- **Não pode:** vender, nem usar com fim comercial.

Vale o texto da licença. As fontes Almendra e Instrument Sans têm licença própria, a [SIL Open Font License](skills/moodboard/site/fontes/LICENCAS.txt).

<div align="center"><sub>Projeto independente. Não é feito nem endossado pela Anthropic.</sub></div>
