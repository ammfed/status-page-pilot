#!/usr/bin/env bash
# Waits until the address of a target serves every file in site/, and fails after 8 minutes.
# Ends early when a newer publish replaced the page, because then these files never appear.
#
#   site/    the published page
#   pages/   the checkout from which publish.sh pushed it
#   TARGET   staging or production
set -euo pipefail

address="https://$GITHUB_REPOSITORY_OWNER.github.io/${GITHUB_REPOSITORY#*/}/"
own_paths=(. ':(exclude)staging')
if [ "$TARGET" = staging ]; then
  address="${address}staging/"
  own_paths=(staging)
fi
cd site

first_difference() {
  find . -type f -printf '%P\n' | while read -r file; do
    # The question mark part passes by the copy that GitHub Pages keeps for ten minutes.
    curl --fail --silent --max-time 10 "$address$file?$GITHUB_RUN_ID-$SECONDS" | cmp --silent - "$file" && continue
    echo "$file"
    break
  done
}

replaced() {
  git -C ../pages fetch --quiet origin gh-pages || return 1
  ! git -C ../pages diff --quiet HEAD FETCH_HEAD -- "${own_paths[@]}"
}

while different=$(first_difference); [ -n "$different" ]; do
  if replaced; then
    echo "::notice::A newer publish of $TARGET replaced this one, so nothing is left to wait for"
    exit 0
  fi
  if [ "$SECONDS" -gt 480 ]; then
    echo "::error::After 8 minutes $address$different is not the published file"
    exit 1
  fi
  sleep 10
done
echo "Published to $address" >> "$GITHUB_STEP_SUMMARY"
