<div align="center">

![Moodboard: a gnome asleep in the forest. He sleeps. The queue moves.](docs/banner-en.jpg)

**An idea board inside your Claude project.**<br>
Paste images, write what you want and press Run. Claude does it.

[Install](#install) · [First board](#your-first-board-in-5-minutes) · [Questions](#questions) · [Português](README.md)

</div>

---

## What is this?

You know when you collect screenshots, colors and ideas before starting something? That is a moodboard.

This one lives inside Claude. The difference: **you click an image, write a request, and Claude works while looking at it.**

![Demo: click the village image, ask for the game menu, press Run, see the menu ready and switch to the café book](docs/demo-en.gif)

<div align="center"><sub>The real app, with the example board. Claude's reply is simulated and sped up.</sub></div>

## Before and after

| Without Moodboard | With Moodboard |
| --- | --- |
| "Use that image from yesterday, the blue one, no, the other one" | Click the image and ask |
| One request, wait, another request, wait | Queue it all and go get coffee |
| References lost in the chat | Everything on the right page |

## Install

You need a Claude account that can create artifacts. No coding needed.

### In Claude, on the web or desktop app

1. Open [claude.ai/plugins](https://claude.ai/plugins).
2. Click **Add**, then **Add marketplace**.
3. Paste `alison-mota/moodboard` and confirm.
4. Pick **Moodboard** and install it.

### In Claude Code

```
/plugin install moodboard --marketplace alison-mota/moodboard
```

<details>
<summary>The command did not work?</summary>

Older Claude Code versions need two lines:

```
/plugin marketplace add alison-mota/moodboard
/plugin install moodboard@moodboard
```

</details>

## Your first board in 5 minutes

**1. Ask for the board.** Open a project in Claude and write:

> create a moodboard here

It opens beside the chat. It stays in your account, and only you can see it.

**2. Add an image.** Copy one and paste it with `Ctrl+V`. No ideas? Press **See an example**.

**3. Make a request.** Click the image, then **Ask Claude**. Write something like "use these colors on my page".

**4. Press Run.** The item lights up while Claude works. At the end, it says what it did.

![The item lit up while Claude works on it, with the queue on the right](docs/fazendo-en.png)

Done. The gnome did not even wake up.

## One book per project

**Books** are on the left. Each book is a separate project, with its own pages and its own queue.

The example has two that have nothing in common: **Gnomes**, a game, and **Café**, a brand. Click the other one and the whole board changes.

![The Café book open, with other pages and another queue. The Gnomes book is still in the list](docs/livros-en.png)

## Things to say

You can click everything. Or just talk:

| Say | What happens |
| --- | --- |
| "open the moodboard" | Opens the project's board |
| "put these 3 images on the Mood page" | Claude sets it up |
| "run the queue" | Does the waiting tasks |
| "bring this game in as a reference" | Researches it and adds it to the board |

## What is in it

- **Items:** images, notes, titles, charts and color palettes.
- **Pages:** one for each part of the idea.
- **Books:** one for each project, with its own queue.
- **Queue:** all at once, or one task at a time to the end. **Stop** halts after the current task.
- **Two languages:** Portuguese and English.

<details>
<summary><b>Options, once you know your way around</b></summary>

All start off. They are in the board's `...` button.

| Option | What it does |
| --- | --- |
| One agent per book | Books run at the same time. Uses more of your plan. |
| Pick the model per task | Big tasks use the strongest model. Simple ones use a light one. |
| Split references | Each reference comes as Design, Mechanics and Summary. |
| "What I liked" note | Each reference gets an empty note for you to fill in. |

</details>

<details>
<summary><b>Shortcuts</b></summary>

| Key | What it does |
| --- | --- |
| `Ctrl+V` | Pastes images, text or colors |
| Double click | Writes in a note |
| `Shift` + click | Picks several |
| `Space` + drag | Pans the board |
| `Ctrl` + mouse wheel | Zooms |
| `1` | Shows everything |
| `Ctrl+Z` | Undoes |

</details>

## Questions

**Does it cost anything?**<br>
Moodboard is free. Claude's work uses your plan, like any chat.

**Who sees my board?**<br>
Only you, until you share it. Whoever opens a shared board can read what is in it.

**Do you get my data?**<br>
No. The plugin has no server and no tracking. Everything stays in your Claude account.

**I pressed Run and nothing happened.**<br>
Claude needs the project chat open. Write "run the queue" there.

**Can Claude delete or publish things by itself?**<br>
The plugin tells it to ask before a task that deletes, publishes, spends money or sends a message.

**Can I have one board per project?**<br>
Yes. And one board can hold several books, one for each subject.

**Why a gnome?**<br>
Someone had to sleep while Claude works.

## What it runs, sends and stores

- The board is a private artifact in your account, with its own database.
- **Run** sends the queue to Claude as a board comment or a chat message.
- The browser keeps only screen preferences, like the last page opened.
- No hooks, no server, no outside downloads.

## Want to change the code?

The page is plain JavaScript, in `skills/moodboard/site`. Tests run in Chrome:

```bash
cd tests
npm install playwright
npx playwright install chromium
node board.mjs
```

Found a bug? [Open an issue](https://github.com/alison-mota/moodboard/issues).

## License

[PolyForm Noncommercial 1.0.0](LICENSE). In plain words:

- **You can:** use, copy, change and share it for free, for personal use, study, charities, schools and government.
- **You cannot:** sell it, or use it for commercial purposes.

The license text is what counts. The Almendra and Instrument Sans fonts have their own license, the [SIL Open Font License](skills/moodboard/site/fontes/LICENCAS.txt).

<div align="center"><sub>Independent project. Not made or endorsed by Anthropic.</sub></div>
