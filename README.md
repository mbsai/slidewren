<div align="center">

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/slidewren-dark.svg"><img src="docs/img/slidewren.svg" alt="Slidewren" width="330"></picture>

### Your AI writes the slides. You fix them by hand.

A free slide editor for HTML presentations. Drag, type and recolour like in PowerPoint.<br>Sliders, quizzes and 3D stay alive, and the deck opens in any browser.

[![Download](https://img.shields.io/github/v/release/mbsai/slidewren?label=Download&color=ff5b35)](https://github.com/mbsai/slidewren/releases/latest)
[![Tests](https://github.com/mbsai/slidewren/actions/workflows/test.yml/badge.svg)](https://github.com/mbsai/slidewren/actions/workflows/test.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-1f2a3f)](LICENSE)

**[Download for Mac, Windows and Linux](https://github.com/mbsai/slidewren/releases/latest)** · [What it can do](docs/GUIDE.md) · [Report a problem](https://github.com/mbsai/slidewren/issues/new/choose)

<img src="docs/img/demo.gif" alt="Editing a slide in Slidewren: new words, new colours, moving a drawing, and a slider that works" width="860">

</div>

## Why

Chatbots make surprisingly good HTML slides. Then you want to move one box, and it takes three prompts, and something else breaks.

Slidewren opens that deck and lets you change it with the mouse. Only the piece you touch changes; the rest of the file stays as it was. And when you do want the AI again, it works on one slide and shows you before and after.

## Start from one of these

Eight finished decks come with it. Every word, picture and number can be changed.

| | | |
|:-:|:-:|:-:|
| ![](docs/img/campaign.webp) | ![](docs/img/seasons.webp) | ![](docs/img/investor.webp) |
| **Campaign pitch** | **School lesson** | **Investor pitch** |
| ![](docs/img/study.webp) | ![](docs/img/code.webp) | ![](docs/img/engineering.webp) |
| **Study talk** | **Data science, with code** | **Engineering review** |
| ![](docs/img/advice.webp) | ![](docs/img/orbit.webp) | ![](docs/img/board.webp) |
| **Public advice** | **Sliders the class can move** | **Board paper** |

Or start blank: 14 slide layouts, 17 looks, 16 colour schemes.

## What you get

**Edit like you know how**
- Double-click words, drag things, line them up, group, turn, copy a style, undo everything
- Charts, tables, shapes, equations, references, films, 1,260 ready-made drawings
- Morph and eleven other transitions, step-by-step reveals, a 3D world behind the slides
- Speaker notes on a second screen, a pen, a pointer, a clock

**Bring what you have**
- HTML decks from any chatbot, reveal.js decks, PowerPoint files, PDFs
- Drop a paper or a report and get a first draft. Numbers in tables are copied from the document, not retyped by the AI
- Up to 12 pictures on a slide, laid out for you

**Use the AI you already have**
- Your Claude Code, Codex or Antigravity plan, with no key
- A key for Claude, OpenAI, Gemini, OpenRouter and others, including free models
- Or none: copy the request into any chat, paste the answer back

**Keep your work yours**
- Decks are ordinary HTML files. Send one to anybody, and it opens in any browser without Slidewren
- No account, no tracking. Documents are read on your computer, and only what you send to an AI leaves it. Once a day the app asks GitHub for a newer version; you can switch that off
- It saves by itself, and asks before it closes on unsaved work

## Install

| | File | Works on |
|---|---|---|
| **Mac** | [`mac-arm64.dmg`](https://github.com/mbsai/slidewren/releases/latest) | Apple chip (M1 or newer), macOS 13 or newer |
| **Windows** | [`windows-x64-setup.exe`](https://github.com/mbsai/slidewren/releases/latest) | Windows 10 (version 2004) or 11, 64-bit |
| **Linux** | [`linux-x64.deb`](https://github.com/mbsai/slidewren/releases/latest) or `.tar.gz` | Ubuntu 24.04 or newer. Debian 13 and Fedora should work, but nobody has tried them yet |
| **Any browser** | [`Slidewren.html`](https://github.com/mbsai/slidewren/releases/latest) | One file, no install. Without the AI programs and the full document reader |

Before it goes out, each installer is [installed and used](https://github.com/mbsai/slidewren/actions/workflows/installers.yml) on clean machines: Windows Server 2022 and 2025, Ubuntu 24.04 and macOS 15.

The apps are not signed yet, so your system asks once:

- **Mac:** open it, choose Done, then System Settings → Privacy & Security → Open Anyway.
- **Windows:** More info → Run anyway.

About 450 MB, most of it the document reader and its models, which work without internet.

## Good to know

- Slides that a deck's own code draws can be reworded and restyled, but not moved around until you convert the deck.
- Slides are 16:9. There is no export to PowerPoint; there is HTML and PDF.
- Google's terms forbid using Antigravity as a "raw model proxy". It is not clear whether asking it from Slidewren counts, so that one is your decision.
- What an AI writes can be wrong. Slidewren lists the numbers in a draft that are not in your document, so you can check them.

The whole list is in [the guide](docs/GUIDE.md).

## Take part

If Slidewren saves you a few rounds with a chatbot, a star helps other people find it.

To work on the code, see [CONTRIBUTING.md](CONTRIBUTING.md).

### Write to us

Something wrong, or missing? [Open an issue](https://github.com/mbsai/slidewren/issues/new/choose), where everyone can read it, or write to [mbsai.research@gmail.com](mailto:mbsai.research@gmail.com).

## Licence

[MIT](LICENSE). It stands on the work of others: [Electron](https://www.electronjs.org), [Docling](https://github.com/docling-project/docling.rs), [three.js](https://threejs.org), [PDF.js](https://mozilla.github.io/pdf.js/), [Lucide](https://lucide.dev), [Fluent Emoji](https://github.com/microsoft/fluentui-emoji), [Lottie](https://airbnb.io/lottie/), [parse5](https://parse5.js.org) and open fonts. Their notices are in [`fonts/`](fonts), in [`parser/`](parser) and at the top of `Slidewren.html`.
