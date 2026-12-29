# Fernwhistle

A cosy plant-collecting game for a phone or a computer. Plain web page, no build step.

- `js/data.js` holds the plants, tools, quests and prices.
- `js/core.js`, `garden.js`, `town.js`, `screens.js`, `meet.js`, `team.js`, `fight.js`, `story.js`, `play.js`: the game itself. They share one scope and load in the order listed in `index.html`.
- `js/ones.js`: plants of your own. `S.mine` holds them by a key such as `p12`; most functions take such a key or the name of a kind.
- `js/life.js`: seasons, shows, merchant, requests, gifts, town plans, fishing. `js/sky.js`: Cloudrest and chapter 4. `js/scenes.js`: evolving, seedlings opening, the balloon. `js/sound.js`: effects and a tune for each place. `js/friends.js`: cuttings, postcards and friend battles.
- New drawings go in a script loaded before `paint.js`. `PLANTS`, `FINDS`, `NATURES`, `TRAITS` and `HUES` may only be added to at the end, because saves and cutting codes count positions.
- `js/saves.js` holds the players on one device and moving a save between devices.
- `js/paint.js` gives every drawing its watercolour look: flat art from `js/art.js` goes through a small WebGL shader once and is kept as a picture.
- `js/app.js` and `sw.js` make it work offline and update by itself.
- **Before every publish, run `node tools/stamp.mjs`.** Installed games only notice a new version when `sw.js` changes.

**Before every publish, also run `node tests/play.cjs`.** It loads old saves, plays the whole story by itself, breeds, battles, visits, and lives through a year of days. One part: `node tests/play.cjs story`. It needs Playwright.

Saves stay on the player's own device. Fonts: Gaegu and Nunito, all under the SIL Open Font License.

`android/` is a small Android app that shows the web game. It updates along with the web version.

`ios/` is the iPhone app for the App Store. It carries the game inside it (`ios/web.mjs` copies the files), so players get changes through App Store updates. XcodeGen makes the Xcode project from `ios/project.yml`. Pull requests build it and play it in a simulated iPhone; **Actions, iPhone app, Run workflow** on `main` sends a build to TestFlight, using the secrets `ASC_KEY_ID`, `ASC_ISSUER_ID` and `ASC_KEY_P8`. The game can tell it is in the app by `window.fernApp`. `privacy.html` and `support.html` are the pages the store listing links to.
