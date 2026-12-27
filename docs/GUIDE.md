# Slidewren

Earlier versions were called Forma. Decks made with them open as before. Inside the code, and in the hidden marks of a deck, the old name stays, so that nothing made earlier stops working.

Slidewren makes and changes HTML presentations by hand, so a chat is only needed for the big things. It is one file, `Slidewren.html`, that opens in a browser and needs no internet.

## Start

The easiest way is the app for Mac, Windows or Linux, from [the releases](https://github.com/mbsai/slidewren/releases/latest). It has everything in it. What follows is for the single file, without the app.

Open `Slidewren.html` in Chrome, Edge or Safari. Then start a new deck, drop one on it, paste a whole answer from a chat, fill in the brief, or pick an example.

The launcher does for the single file what the app does by itself. It needs Node.js and the source of Slidewren. On a Mac, open `Open Slidewren.command`. On Windows and Linux, run `node server.mjs` in that folder. It is needed for the AI programs on your computer, for AI services that refuse requests from a page, and to read Word files, scans and most documents with certainty.

## What you can do

| To | Do this |
|---|---|
| Change words | Double-click them |
| Change size, colour, font or place | Click once, then use the Edit tab above the slide, or drag |
| Copy, cut, paste, duplicate, delete | Click a thing, then the Edit tab, the right mouse button, or the usual keys. It also works on another slide, and in another deck |
| See what can be done with a thing or a slide | Click it with the right mouse button |
| Pick several things | Shift and click, or draw a box around them. Group them and they stay together |
| Line up, bring to front, turn, flip, lock | The Edit tab, or the round handle above a thing to turn it |
| Bullets, numbers, indent, line spacing, columns, a link | Click the words, then the Edit tab |
| Give one thing the look of another | Copy style, then click the other thing |
| Change the background of a slide | The Design tab: "Slide background". One of the deck's own, any colour, or a picture |
| Put in a film or sound | More, then "Film or sound…", up to 80 MB |
| Find and replace words, see everything on a slide, zoom, grid lines, all keys | The small icons at the bottom right |
| Leave a slide out without deleting it | The dots on a slide, then "Hide when presenting" |
| Change everything of one kind | Click once, then "All … like it" |
| Change a colour or font in the whole deck | The Design tab: Colours and Fonts |
| Change every colour at once | The Design tab: pick a "Colour scheme", or make one from your own colour |
| Choose a colour of your own | Click any colour field. "Swatches" has the colours of the deck in five steps, 45 ready-made ones, greys and the ones used lately. "Mix a colour" has the slider, a code or name, and red, green and blue |
| Change the whole style | The Design tab: "All looks". There are seventeen. For decks that Slidewren made or converted |
| Put a ready-made drawing on a slide | More, then "Ready-made drawing…". There are 1,260, found by name, still or moving |
| Put a 3D world behind the slides | The Design tab: "3D world". Pick the sea, space, the sky or a dark room, tick the slides that show it, and choose what the camera looks at |
| Work on a PDF | Drop it on the first page. The words can be changed. Everything else on a page is one picture behind them |
| Work on a PowerPoint file | Drop it on the first page, or use Open. It becomes an HTML deck; the file itself is not changed |
| Get everything in a deck whose code draws its slides | The Design tab, then "Convert to a Slidewren deck" |
| Start from nothing | On the first page pick Blank, or an outline such as Progress update or Longer talk |
| Add a slide | New slide, then one of fourteen layouts. Click a `[…]` place to fill it, Tab for the next |
| Fill a table | Paste cells from a spreadsheet, or type and press Tab |
| Choose how slides change | The Transitions tab |
| Let things glide from one slide to the next | Transitions, then Morph. "Copy this slide" is beside it: move or change things on the copy |
| Show things one at a time | Click a thing, then the Transitions tab: "When it shows" |
| Add text, a picture, a chart, a table, a shape and more | The icons beside the tabs. Pictures can also be dropped or pasted |
| Change a chart's numbers | Double-click the chart. A spreadsheet can be pasted into its table |
| Move, copy, add or delete slides | Drag them on the left, or use the dots on a slide |
| Find what goes wrong | Check |
| Ask a chat | Press Ask AI, write what you want, copy, paste into your chat, then paste the answer back |
| Show it | Present. A second window can show notes, the time and the next slide. P is a pen, L a pointer, B a black screen, and a number with Enter goes to that slide |
| Give the deck to somebody | Export, then HTML file. It is one file that opens in any browser, without Slidewren and without internet |
| Print or make a PDF | Export, then PDF |

## Data, pictures and sources

| To | Do this |
|---|---|
| Plot repeats, dose curves or scatter | Chart, then a kind under "Measurements". Paste the numbers or open a CSV file |
| Add a microscope or gel picture | More, then "Instrument picture". A dropped TIFF opens the same window |
| Put a plot saved as PDF on a slide | Drop it on the slide. A PDF with one page becomes a picture |
| Add a scale bar | It is there if the file knows its size. If not, drag along something whose length you know |
| Write an equation or a reaction | More, then "Equation" |
| Write x², H₂O or µ | While typing, use the buttons in the row above the slide |
| Add references | More, then "References" |
| Keep to time | Present, open the notes window, type the length of the talk |

Slidewren does not run statistical tests. You type the p value.

Without a mouse: Tab to the slide, Enter picks the first thing, Tab the next, Enter types, arrows move it, Escape lets go.

Slidewren saves by itself:

- **A new deck** is kept in Slidewren as you work. Press Save once to choose a file for it.
- **A deck with a file** is saved to that file a moment after every change. A browser may ask for permission first, once, when you press Save.
- **If something else changed the file, or it was moved,** Slidewren stops saving to it and says so. Nothing is overwritten until you decide.
- **Recent**, on the first page, lists what you worked on, with everything you can still undo.
- **Closing the app** with work that is in no file asks: Save, Delete or Cancel. A browser only allows its own short question there, and the copy stays under Recent.

Rest the pointer on an icon to see what it does and which key does the same.

## A first draft by an AI

"Or have an AI write the first draft" asks what it is about, who will see it, and for your notes. The AI writes only what goes on each slide. Slidewren lays it out with its own designs, draws the charts, and finds the largest words that fit. So a small or free model also gets an ordered, readable deck. Charts from a draft keep their numbers: double-click to change them.

If you choose no look, Slidewren picks one that suits the topic. It also varies the backgrounds, and turns a plain list into cards, dates, steps or large numbers when the words allow it, so even an answer of only headings and lists becomes a varied deck. The words stay as the AI wrote them.

There are twenty-one kinds of slide, among them one big number, steps, a cycle, a pyramid, a quotation, a comparison, a timeline, a quiz, a slider through several states and a 3D model to turn by dragging. What Slidewren cannot promise is the quality of the words, the drawings and anything the AI programs itself. Check the facts.

"How lively" says how much should happen: calm, lively, or a journey through a 3D world, where the camera travels to the next thing each time a slide turns.

You see how long it has been running, and can stop it. Without a key, "Copy for my chat" gives the same request for any chat. Paste the whole answer in the box at the top.

### From a paper, a report or another file

Drop a file on the form, or press "Choose a document…". Slidewren reads it and shows what it found: the words, tables, figures and formulas, each with a tick. Untick what should stay out, say who will watch, how long and how lively, and send. A file dropped outside the form is opened as a deck instead.

| File | App or launcher | Page alone |
|---|---|---|
| PDF, also with two columns | Yes, every table read twice | Yes, tables read once |
| Scanned PDF, or a photo of a page | Yes | No |
| Word, PowerPoint, Excel, web page, EPUB | Yes | No |
| Markdown, text, CSV | Yes | Yes |

- **Numbers.** The AI does not retype a table. It says which table, rows and columns, and Slidewren puts the exact cells in. A chart made from a table takes its numbers the same way.
- **Tables are read twice**: from the words stored in the PDF, and from the picture of the page. Some papers print − and ± correctly but store other signs. Slidewren puts these right and says how many.
- **What stays unclear** is shown as a picture of the table, never as guessed cells.
- **How long it is decides what goes in.** The answer, who was studied, the size of each main finding and the main limit always come first, even on one slide. More slides go further into the methods and the smaller results. Leave "How long?" empty and the AI chooses the number of slides that covers the whole document, with an introduction. Write "6 slides" under "How long?" for an exact number.
- **One panel of a figure.** An AI that can see pictures may show only the panel it speaks about. Slidewren cuts it out with its own axes, the names it shares with a neighbour and its colour bar. If the panels cannot be told apart for certain, it uses the whole figure.
- **After the draft** Slidewren lists each number that is not in your document. Some are worked out and right, so look before you change them.
- Figures and formulas are cut out of the page as pictures. References are left out. Slidewren reads the first 60 pages.
- The document is read on your computer. What you leave ticked then goes to the AI you connected.

## Changing a deck with an AI

Ask AI has three choices. "This slide" and "New slide" work best for decks that Slidewren drafted or that began as Blank and hold drafted slides: the AI may answer in Slidewren's simple tags, and Slidewren lays the slide out, fits the words and keeps the notes, the source and the transition. "Whole deck" is for wording and small changes everywhere. Nothing changes until you have seen before and after. If something would run off the slide or cannot be read, the window says so.

Along with a request go short lessons about drawing, movement, 3D or things to play with, but only those the request needs. They work with any model, also through copy and paste.

- **Drawings.** The AI names ready-made ones, or gives the sizes of boxes, cans, balls, cones and pipes, and Slidewren draws machines, buildings and networks from above at an angle. Scientific drawings have rules of their own, such as "draw no invented measurements".
- **Transitions.** The AI can choose one for a single slide. There are twelve, among them Morph, Open, Focus, Soft wipe and Tiles.
- **Transitions without asking.** A lively draft in which the AI named no transition gets some by itself, at most on every other slide.
- **The paper behind the deck.** A deck drafted from a document keeps its words and figures beside it. The chat gets the passages that fit your request (untick "Send passages from …" to leave them out) and can put any figure on a slide, whole or one panel of it: "split Figure 2 into its panels, one slide each". These are kept in the browser with the deck, not in the saved file.
- **Pictures, plots and tables.** Drop up to 12 files into Ask AI, or paste them: PNG, JPEG, SVG, WebP, GIF, TIFF, a plot as PDF, a table as CSV, notes as text. Then say what should happen: "add a slide for each plot", "put these nine photos on one slide with captions". A model that can see pictures gets a small copy of them; others get only the names. EPS does not work: save it as SVG or PDF.
- **Jobs for the whole deck.** Bigger text on all slides or some, another font, a logo, slide numbers, words at the foot, colours, transitions, steps, words changed everywhere, notes, moving, copying and deleting slides. The AI names the job and Slidewren does it, so slides are not written anew.
- **Arrange.** Put pictures, text, tables and charts on a slide in any way, then ask for them to be arranged. The AI says what stands beside or under what, and Slidewren works out places and sizes. Every piece can still be edited. You can ask for a heading and for words under each picture, and arrange again later.
- **Biology drawings.** 33 ready-made drawings of bacteria, phages, plasmids, membranes, pumps, cells, dishes, tubes and more, for you (More, Drawing) and for the AI. Some move by themselves.
- **Questions.** Ask something about your deck and the answer appears in the pane.
- **Send it back to fix.** If an answer has a fault, this button sends it back with what is wrong. Without a key it copies a note for your chat. A request with a key may cost money, so it never happens by itself.

## Colour schemes

There are sixteen, plus one made from any colour you choose. A scheme changes backgrounds, words, charts, drawings and 3D models on every slide, in one step that Undo takes back. You can try several one after another: each starts from the first colours, and "Back to the first colours" returns to them. In a deck made elsewhere, Slidewren swaps the hues and keeps how light or dark each one is, so words stay as readable as they were. Photos do not change.

## Converting a deck

A PowerPoint file (.pptx) or an HTML deck becomes a deck of Slidewren's own: every piece stands where it stood and can be moved, retyped, recoloured or given a transition. Charts from PowerPoint keep their numbers. Tables, notes, pictures, transitions and what comes on a click come along too. Slidewren says what it could not bring.

What changes on the way:

- In an HTML deck the code stays behind. Sliders, quizzes and buttons become still, and a 3D model becomes a picture. Convert only if you want to edit. "Back to the original" is in the message, and the original file is never changed.
- A small page inside a slide (a frame) stays as it is and stays live, so colour schemes do not reach it. The small previews and paper show a grey tile in its place.
- Words cut to an unusual shape in an HTML deck show in full.
- In PowerPoint, movement along a path and most effects become a plain fade. Pie charts become bars. Fonts that are not on the computer are replaced by the closest one Slidewren has.
- In a dark colour scheme a black logo on a see-through ground can disappear. Give it a light box, or pick a light scheme.
- Of a PDF, only the words come as words. Charts, tables' lines and photos are one picture for each page, and fonts are replaced by the closest one Slidewren has. A scanned page has no words to change.
- Old .ppt files and Keynote cannot be opened. Save them as .pptx first.

## Connect AI

"Connect AI", on the first page and in the Ask AI pane, lets Slidewren send requests itself. There are two ways: a plan you already pay for, or a key.

### Your own plan, no key

If Claude Code, Codex or Antigravity is on this computer and signed in, Slidewren can ask it. In the app, press Connect AI, choose the program and press Connect. Without the app, start Slidewren with its launcher first.

- **Sign-in stays in the program.** Slidewren has no sign-in of its own and never sees your password or token.
- **It uses your plan's limits**, not pay-as-you-go. Slidewren hides any API key in your settings from the program. If the program itself is signed in with a paid key, the window says so.
- **The program only writes.** Slidewren starts it in an empty folder with its tools off, so it should not read or change your files.
- **Pictures:** Claude Code and Codex see them. Antigravity gets only their names.
- **Antigravity:** Google's terms forbid using it as a "raw model proxy". It is not clear whether this counts, so it is your decision.
- This does not work if you open `Slidewren.html` by itself, because a page cannot start a program.

### With a key

Choose a service, paste your key and press Connect. The models then appear.

- **A service with models of its own** (Claude, OpenAI, Gemini, Mistral, DeepSeek, Grok): newest first.
- **A service that passes you on to many makers** (OpenRouter, Together, Fireworks, Hugging Face, Vercel, Groq): the ones listed as free come first, then the others from A to Z.
- **Effort** is how long the model thinks. It shows the levels the service lists for that model. Higher is slower and costs more.

Models that only make pictures, sound or bulk jobs are left out. The key stays in memory until the page closes or reloads, and goes only to the service you chose. A chat subscription is not a key, and the service may charge you.

Claude Code, Codex and Antigravity were used for real, and so was OpenRouter with one free model. The other services were tested with a stand-in.

## Limits

- Slides that a deck's own code draws cannot be moved, copied or added to until the deck is converted.
- Check tries sliders, but it does not press buttons. It cannot measure contrast over photos and films.
- Quizzes, sliders and 3D models come from an AI draft or a chat. There is no button to add one by hand, only for a 3D world. Slides are 16:9 only.
- A crop or contrast change becomes part of the picture on the slide. To start over, add the original file again.
- The document reader comes with the apps. It does not exist for Intel Macs. If you run Slidewren from its source, fetch it with `python app/fetch.py parser`.
- CZI, ND2, LIF, DICOM and PDF figures have to be saved as TIFF or PNG first.
- Morph pairs things by their words, picture or place. A thing that changed completely fades instead. In a Reveal deck, Reveal's own version of it is used.
- A 3D world adds about 550 KB to a deck and needs WebGL. Without it the slides keep a dark ground. Ready-made drawings stand in it like cut-out card, not as solid things.
- Compared with PowerPoint, these are missing: comments, several people working at once, macros, recording, WordArt and text on a curve, joining shapes, films cut to length, and rulers. For line, fill and motion the choice is smaller.
- Firefox is not tested.
- A PDF shows every slide with all its steps, and nothing moves.
