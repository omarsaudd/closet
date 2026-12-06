#!/usr/bin/env bash
# Raise the app version by one everywhere it appears: header label, update check, offline cache.
set -euo pipefail
cd "$(dirname "$0")"
old=$(grep -o '"version": *[0-9]*' version.json | grep -o '[0-9]*$')
new=$((old + 1))
sed -i "s/const APP_VERSION=$old;/const APP_VERSION=$new;/" index.html
sed -i "s/const VERSION = 'closet-v$old';/const VERSION = 'closet-v$new';/" sw.js
echo "{\"version\": $new}" > version.json
grep -q "const APP_VERSION=$new;" index.html && grep -q "closet-v$new" sw.js && echo "v$old -> v$new"
