#!/usr/bin/env bash
# Puts the finished page onto the branch gh-pages. The workflows deploy and refresh both run it.
#
#   site/    the finished page, with the time of its reading in read-at.txt
#   pages/   a checkout of the branch gh-pages that may push
#   TARGET   staging or production
#   COMMIT   the commit that the page was built from
#   REFRESH  true when only the facts are new
set -euo pipefail

case "$TARGET" in
  production) folder=pages ;;
  staging) folder=pages/staging ;;
  *) echo "::error::TARGET must be staging or production, not $TARGET"; exit 1 ;;
esac
if ! [[ "$COMMIT" =~ ^[0-9a-f]{40}$ ]]; then
  echo "::error::COMMIT must be a full commit, not $COMMIT"
  exit 1
fi
if [ ! -f site/index.html ]; then
  echo "::error::There is no finished page in site/"
  exit 1
fi

what="deploy $COMMIT to $TARGET"
if [ "${REFRESH:-}" = true ]; then what="refresh the facts of $TARGET at $COMMIT"; fi

# The next refresh builds this commit again, so a refresh never brings new code.
echo "$COMMIT" > site/commit.txt
git -C pages config user.name "github-actions[bot]"
git -C pages config user.email "41898282+github-actions[bot]@users.noreply.github.com"

reading_in() { cat "$1/read-at.txt" 2>/dev/null || true; }

for _ in 1 2 3 4 5; do
  # A deploy may have come first. Its code stays, and the next refresh takes it.
  if [ "${REFRESH:-}" = true ] && [ "$(cat "$folder/commit.txt" 2>/dev/null)" != "$COMMIT" ]; then
    echo "::notice::$TARGET does not run $COMMIT, so this refresh leaves it as it is"
    echo "published=false" >> "${GITHUB_OUTPUT:-/dev/null}"
    exit 0
  fi
  # ISO times in UTC sort as text. Code from before this file existed writes none, and then the
  # refresh publishes.
  if [ "${REFRESH:-}" = true ] && [ -f site/read-at.txt ] &&
    [[ "$(reading_in "$folder")" > "$(reading_in site)" ]]; then
    echo "::notice::$TARGET already holds a later reading, so this refresh leaves it as it is"
    echo "published=false" >> "${GITHUB_OUTPUT:-/dev/null}"
    exit 0
  fi
  # Each target adds only its own paths, so neither can change the other one.
  if [ "$TARGET" = production ]; then
    find pages -mindepth 1 -maxdepth 1 ! -name .git ! -name staging -exec rm -rf {} +
    cp -R site/. pages/
    touch pages/.nojekyll
    git -C pages add --all -- . ':(exclude)staging'
  else
    rm -rf pages/staging
    mkdir pages/staging
    cp -R site/. pages/staging/
    git -C pages add --all -- staging
  fi
  git -C pages commit --quiet --allow-empty -m "$what"
  if git -C pages push origin HEAD:gh-pages; then
    echo "published=true" >> "${GITHUB_OUTPUT:-/dev/null}"
    exit 0
  fi
  # Somebody else published since the checkout, maybe to this target. A rebase could mix two pages,
  # so the files go again onto the newest branch.
  git -C pages fetch origin gh-pages
  git -C pages reset --quiet --hard FETCH_HEAD
done
echo "::error::The branch gh-pages changed five times during this run"
exit 1
