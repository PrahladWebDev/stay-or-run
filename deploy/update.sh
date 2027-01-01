#!/usr/bin/env bash
# Pulls the newest files, prepares them beside the live site, then swaps them in.
# If the site stops answering after the swap, the old version is put back.
# Used by GitHub Actions and by hand. Needs no Node, no PM2 and no sudo.
set -euo pipefail

SITE=island.prahladsingh.in

# Asks this server for the page and the game code, without going through DNS.
answers() {
  local page
  page=$(curl -fsS --max-time 15 --resolve "$SITE:443:127.0.0.1" "https://$SITE/" 2>/dev/null) || return 1
  [[ "$page" == *"<title>Can you survive this island?</title>"* ]] || return 1
  curl -fsS --max-time 20 -o /dev/null --resolve "$SITE:443:127.0.0.1" "https://$SITE/game.js" 2>/dev/null
}

main() {
  cd "$(dirname "$0")/.."

  echo "== Getting the newest files"
  git pull --ff-only

  echo "== Preparing"
  rm -rf site-next
  cp -r public site-next
  [ -s site-next/index.html ] && [ -s site-next/game.js ] || { echo "Files are missing. The live site was not touched."; exit 1; }
  find site-next -type f \( -name '*.html' -o -name '*.js' -o -name '*.json' -o -name '*.css' -o -name '*.svg' \) -exec gzip -9 -k {} +
  chmod -R a+rX site-next

  local was_up=no
  if answers; then was_up=yes; fi

  rm -rf site-old
  if [ -d site ]; then mv site site-old; fi
  mv site-next site

  if answers; then
    echo "== Live: https://$SITE ($(git log -1 --format='%h %s'))"
  elif [ "$was_up" = yes ]; then
    rm -rf site
    mv site-old site
    echo "The site stopped answering, so the previous version was put back."
    exit 1
  else
    echo "== Files are ready. The site does not answer yet, so finish the Nginx and SSL steps in DEPLOY.md."
  fi
  exit 0
}
main "$@"
