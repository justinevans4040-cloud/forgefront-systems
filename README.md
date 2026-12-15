# ForgeFront Systems — website source

Static site source mirrored from production (https://forgefront-systems.vercel.app/)
on December 15, 2026, so the full site source lives in this repo.

One copy change from the mirrored production version: every occurrence of
the phrase Justin ordered removed was removed (6 occurrences across titan.html,
js/fleet.js, js/data/fleet.js, and js/data/products.js). Nothing else changed.

Binary assets are stored base64-encoded under assets-b64/ and decoded by build_assets.py during the Vercel build (see vercel.json). index.html is the homepage.

Products headline: Proof, not promises.
