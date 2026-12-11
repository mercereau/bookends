#!/bin/sh
# Copies the website into app/www so it can be bundled inside the app.
# The website is the source of truth: never edit files in app/www.
set -e
cd "$(dirname "$0")/.."
SITE=..
rm -rf www
mkdir -p www
cp "$SITE/index.html" www/
cp -R "$SITE/css" "$SITE/js" "$SITE/data" "$SITE/fonts" www/
cp "$SITE/favicon.ico" "$SITE/favicon.svg" "$SITE/apple-touch-icon.png" "$SITE/site.webmanifest" www/
cp "$SITE"/icon-*.png www/
# Let the app draw edge to edge; the CSS pads around the notch and Home indicator with env(safe-area-inset-*)
sed -i.bak 's/content="width=device-width, initial-scale=1"/content="width=device-width, initial-scale=1, viewport-fit=cover"/' www/index.html && rm www/index.html.bak
grep -q "viewport-fit=cover" www/index.html || { echo "Couldn't add viewport-fit=cover to www/index.html" >&2; exit 1; }
# Put the commit hash in the About screen's version line
sh "$SITE/scripts/stamp-build.sh" www/js/app.js
echo "Copied the website into app/www"
