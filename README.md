# Fernwhistle

A cosy plant-collecting game for a phone or a computer. Plain web page, no build step.

- `js/data.js` holds the plants, tools, quests and prices.
- `js/saves.js` holds the players on one device and moving a save between devices.
- `js/app.js` and `sw.js` make it work offline and update by itself.
- **Before every publish, run `node tools/stamp.mjs`.** Installed games only notice a new version when `sw.js` changes.

Saves stay on the player's own device. Fonts: Grandstander and Nunito, both under the SIL Open Font License.

`android/` is a small Android app that shows the web game. It updates along with the web version.
