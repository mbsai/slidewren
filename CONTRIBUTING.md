# Working on Slidewren

You need Node.js 22 or newer. There is no framework: the page is plain JavaScript in `src/`, put into one file by esbuild.

```bash
npm ci
npm run build     # makes Slidewren.html
npm start         # opens it with the launcher, on http://127.0.0.1:47849
npm test
```

| Folder | What it is |
|---|---|
| `src/` | The editor. `app.js` is the start; `source.mjs` changes the HTML of a deck without rewriting the rest |
| `app/` | The desktop app (Electron) and `pack.py`, which makes the installers |
| `parser/` | The document reader. `python app/fetch.py parser` brings it, about 390 MB |
| `examples/`, `fonts/`, `logo/` | What is built into the page |
| `tests/` | `npm test` runs the parts without a window. The `.py` files drive a browser with Playwright |

**One rule matters most:** an edit changes only the piece it is about. The rest of a person's file stays as it was, letter for letter.

Inside the code the old name `Forma` stays in places, so that decks made with early versions keep working.

Small fixes: open a pull request. For something larger, open an issue first, so that nobody works in vain.
