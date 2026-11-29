#!/bin/bash
# SOVEREIGN launcher for macOS — opens the game in an app-style browser window.
cd "$(dirname "$0")" || exit 1
DIR="$(pwd)"
URL="file://$(printf '%s' "$DIR/index.html" | sed 's/ /%20/g')"
ARGS=(--app="$URL" --start-maximized --autoplay-policy=no-user-gesture-required)
if [ -d "/Applications/Google Chrome.app" ]; then
  open -na "Google Chrome" --args "${ARGS[@]}"
elif [ -d "/Applications/Microsoft Edge.app" ]; then
  open -na "Microsoft Edge" --args "${ARGS[@]}"
elif [ -d "/Applications/Brave Browser.app" ]; then
  open -na "Brave Browser" --args "${ARGS[@]}"
else
  open "$DIR/index.html"
fi
