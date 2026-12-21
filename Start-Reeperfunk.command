#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
node server.cjs || read -r "?Reeperfunk stopped. Press Return to close."
