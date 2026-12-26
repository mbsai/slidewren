#!/bin/zsh
# Double-click to start Slidewren. Only needed for AI services that refuse requests from a page; otherwise open Slidewren.html.
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
command -v node >/dev/null || { echo "This needs Node.js. You can also open Slidewren.html directly."; read -k1; exit 1; }
exec node server.mjs --open
