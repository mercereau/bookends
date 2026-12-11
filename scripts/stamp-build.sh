#!/bin/sh
# Writes the current commit's short hash into a copy of app.js, for the version line at the bottom of About.
# Usage: sh scripts/stamp-build.sh path/to/app.js
#   - The iPhone app runs this on app/www/js/app.js every time it copies the website (npm run build).
#   - On Cloudflare, set the build command to: sh scripts/stamp-build.sh js/app.js
#     (Optional. Without it the website shows just the version number.)
# A "-dirty" ending means it was built with changes that weren't committed yet.
set -e
FILE="$1"
[ -f "$FILE" ] || { echo "stamp-build: no such file: $FILE" >&2; exit 1; }
REPO="$(cd "$(dirname "$0")/.." && pwd)"
if [ -n "$WORKERS_CI_COMMIT_SHA" ]; then
  HASH=$(printf %s "$WORKERS_CI_COMMIT_SHA" | cut -c1-7)
elif HASH=$(git -C "$REPO" rev-parse --short=7 HEAD 2>/dev/null); then
  [ -z "$(git -C "$REPO" status --porcelain 2>/dev/null)" ] || HASH="$HASH-dirty"
else
  echo "stamp-build: no git commit found, leaving the build hash empty" >&2
  exit 0
fi
sed -i.bak "s/^const BUILD_HASH=\"[^\"]*\";/const BUILD_HASH=\"$HASH\";/" "$FILE" && rm -f "$FILE.bak"
grep -q "^const BUILD_HASH=\"$HASH\";" "$FILE" || { echo "stamp-build: couldn't find BUILD_HASH in $FILE" >&2; exit 1; }
echo "Stamped build $HASH into $FILE"
