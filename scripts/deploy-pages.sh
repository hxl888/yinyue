#!/usr/bin/env bash
# 构建并推送到 GitHub Pages（hxl888.github.io/yinyue）
# 用法：bash scripts/deploy-pages.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PAGES_REPO="${YINYUE_PAGES_REPO:-git@github.com:hxl888/yinyue.git}"
PAGES_BRANCH="${YINYUE_PAGES_BRANCH:-gh-pages}"
SITE_URL="${YINYUE_PAGES_URL:-https://hxl888.github.io/yinyue}"
BASE_URL="${NUXT_APP_BASE_URL:-/yinyue/}"
SITE_ORIGIN="${SITE_ORIGIN:-${NUXT_PUBLIC_SITE_ORIGIN:-$SITE_URL}}"

cd "$ROOT"

SRC_SHA="$(git rev-parse --short HEAD 2>/dev/null || echo nogit)"
SRC_SUBJECT="$(git log -1 --pretty=%s 2>/dev/null || echo 'manual deploy')"
COMMIT_MSG="$(cat <<EOF
deploy: sync ${SRC_SHA}

${SRC_SUBJECT}
EOF
)"

echo "==> Build Pages package (base ${BASE_URL}, origin ${SITE_ORIGIN})"
export NUXT_APP_BASE_URL="$BASE_URL"
export NUXT_PUBLIC_SITE_ORIGIN="$SITE_ORIGIN"
export SITE_ORIGIN
npm run generate

DIST_DIR="$ROOT/.output/public"
if [[ ! -f "$DIST_DIR/index.html" ]]; then
  echo "error: $DIST_DIR/index.html missing" >&2
  exit 1
fi
if [[ ! -d "$DIST_DIR/samples" ]]; then
  echo "error: samples missing from generate output" >&2
  exit 1
fi

TMP="$(mktemp -d)"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT

sync_dist() {
  rsync -a --delete --exclude '.git' "$DIST_DIR/" "$TMP/pages/"
  touch "$TMP/pages/.nojekyll"
}

commit_dist() {
  sync_dist
  git -C "$TMP/pages" add -A
  if git -C "$TMP/pages" diff --cached --quiet; then
    return 1
  fi
  git -C "$TMP/pages" commit -m "$COMMIT_MSG"
  return 0
}

push_pages() {
  local attempt
  for attempt in 1 2 3; do
    if git -C "$TMP/pages" push -u origin "HEAD:$PAGES_BRANCH"; then
      return 0
    fi
    echo "==> Push rejected; refresh tip and re-sync (attempt ${attempt}/3)"
    git -C "$TMP/pages" fetch origin "$PAGES_BRANCH"
    git -C "$TMP/pages" reset --hard "origin/$PAGES_BRANCH"
    if ! commit_dist; then
      echo "==> Already matches remote after refresh"
      return 0
    fi
  done
  echo "error: failed to push $PAGES_BRANCH after retries" >&2
  exit 1
}

echo "==> Prepare $PAGES_BRANCH"
if git ls-remote --exit-code --heads "$PAGES_REPO" "$PAGES_BRANCH" >/dev/null 2>&1; then
  git clone --depth 1 -b "$PAGES_BRANCH" "$PAGES_REPO" "$TMP/pages"
else
  mkdir -p "$TMP/pages"
  git -C "$TMP/pages" init -b "$PAGES_BRANCH"
  git -C "$TMP/pages" remote add origin "$PAGES_REPO"
fi

echo "==> Sync generate output → pages working tree"
if commit_dist; then
  echo "==> Push $PAGES_BRANCH"
  push_pages
else
  echo "==> No Pages content changes (already up to date)"
fi

PAGES_SHA="$(git -C "$TMP/pages" rev-parse --short HEAD)"
echo "Done. Pages ${PAGES_SHA} ← src ${SRC_SHA}"
echo "Open ${SITE_URL}/"
