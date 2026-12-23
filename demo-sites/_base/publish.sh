#!/bin/bash
# Publishes each demo site to a GitHub repository of its own, served by GitHub Pages.
# The source stays here: edit in demo-sites/, run build.py, then this.
#   bash demo-sites/_base/publish.sh            # both sites
#   bash demo-sites/_base/publish.sh lohet      # one
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OWNER="$(gh api user --jq .login)"
repo_for() { case "$1" in lohet) echo lohet-burger ;; liv-clinic) echo liv-clinic ;; *) echo "$1" ;; esac; }
for SITE in "${@:-lohet liv-clinic}"; do for S in $SITE; do
  REPO="$(repo_for "$S")"; TMP="$(mktemp -d)"
  gh repo view "$OWNER/$REPO" >/dev/null 2>&1 || gh repo create "$OWNER/$REPO" --public --description "Concept site · design and build by Made by RAZ" >/dev/null
  cp -R "$ROOT/$S/." "$TMP/"; touch "$TMP/.nojekyll"
  ( cd "$TMP" && git init -q -b main && git add -A && git -c user.name="$(git -C "$ROOT" config user.name)" -c user.email="$(git -C "$ROOT" config user.email)" commit -q -m "Publish $S from raz-site/demo-sites" \
    && git push -q -f "https://github.com/$OWNER/$REPO.git" main )
  gh api -X POST "repos/$OWNER/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 || true
  rm -rf "$TMP"
  echo "$S -> https://$OWNER.github.io/$REPO/"
done; done
