# The document reader

`<system>-<processor>/docling-rs` is the Rust version of Docling, version 2.117.3, MIT licence: https://github.com/docling-project/docling.rs
The folder name is what Node.js calls the system: `darwin-arm64`, `win32-x64`, `linux-x64`, `linux-arm64`. Only `darwin-arm64` is here; those for Windows and Linux (x64) are in `~/Slidewren builds/parts/readers`. The Windows one needs four files of Microsoft's Visual C++ runtime beside it, which `app/pack.py` adds. For Intel Macs it has to be built from source.

`.models` is the same for every system: Docling's layout and table models, and PP-OCR for words in pictures. They are made and licensed by others. `app/pack.py` puts their list and licence texts, as `docling-rs` publishes them, into every finished app.

`FORMA_PARSER` can point to another folder.
