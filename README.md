# Closet

A phone-first wardrobe app. Photograph your clothes, the background is removed on the phone, Claude tags each piece, and you get outfit ideas for wherever you're going (office, night out, date, wedding…).

## Install on iPhone
1. Open the site in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open Closet from the home screen. It runs full screen and works offline.

## Claude stylist
Tap the gear icon and paste your own Claude API key (from console.anthropic.com). The key is stored only on your phone and sent only to Anthropic. Without a key, outfits come from simple colour and dress-code rules.

## Your data
Everything is stored on your phone (IndexedDB). Nothing goes to this website. Use **Settings → Save backup** now and then. The home-screen app and Safari keep separate storage.

## Files
- `index.html`: the whole app
- `sw.js`: offline support (internet first, phone copy when offline)
- `version.json`: the live version number; the app compares it with its own and offers an update
- `bump.sh`: run once per update to raise the version in `index.html`, `sw.js` and `version.json` together
- `ml/`: the smart cut-out (the IS-Net background-removal model plus ONNX Runtime Web, ~60 MB). It runs on the phone, downloads on first use and is kept across updates. See `ml/NOTICE.txt`
- `manifest.webmanifest`, `icons/`: home-screen install
- `vendor/anthropic.mjs`: Anthropic TypeScript SDK 1.12.0, bundled for the browser
