<h1 align="center">
  <a href="https://mikoronjoo.github.io/tap-rush/"><img src="public/logo.svg" alt="Tap Rush" width="370"></a>
</h1>

<p align="center">
  <strong>One screen. Four players. Who taps first?</strong><br>
  v1.5.0 &nbsp;·&nbsp; 30 mini-games &nbsp;·&nbsp; 4 difficulty levels &nbsp;·&nbsp; 11 languages
</p>

<p align="center">
  <a href="https://mikoronjoo.github.io/tap-rush/"><strong>Play in your browser</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/MiKoronjoo/tap-rush/releases/tag/v1.5.0">Release v1.5.0</a> &nbsp;·&nbsp;
  <a href="README.fa.md">راهنمای فارسی</a>
</p>

<p align="center">
  <img src="docs/screenshots/en-menu.png" width="31%" alt="Choosing four players on Hard">
  <img src="docs/screenshots/en-sad.png" width="31%" alt="Spotting a sad face with four players">
  <img src="docs/screenshots/en-dice.png" width="31%" alt="A correct tap with matching dice totals">
</p>

Watch the middle of the screen and hit your button the instant the rule is true. Spot a frown in a crowd, race to match two dice totals, or count down to zero after the numbers disappear. Practice solo or share one screen with up to three friends.

## Download

| System | Download | How to use it |
| --- | :---: | --- |
| Android 8+ | [![APK Universal](docs/badges/apk.svg)](https://github.com/MiKoronjoo/tap-rush/releases/download/v1.5.0/TapRush-v1.5.0.apk) | Install on a phone or tablet with an up-to-date Android System WebView. |
| Windows, macOS, Linux | [![HTML Offline](docs/badges/html.svg)](https://github.com/MiKoronjoo/tap-rush/releases/download/v1.5.0/TapRush-v1.5.0.html) | Open the file in a browser. It works offline without a server. |
| Web hosting | [![PWA ZIP](docs/badges/pwa.svg)](https://github.com/MiKoronjoo/tap-rush/releases/download/v1.5.0/TapRush-v1.5.0-PWA.zip) | Extract the ZIP to an HTTPS static host. Keep all files together. |

To install the PWA on a phone or computer, [open the game](https://mikoronjoo.github.io/tap-rush/) and choose **Install** or **Add to Home Screen**. You can play offline after the first full load.

## How to play

1. Pick the number of players and the difficulty. Each player gets a colored button and a keyboard shortcut.
2. Choose **Quick Game** for 10 different games in random order, or **Custom Game** to select games, points and other options.
3. Read the rule in the middle. Tap, click or press your key when the condition is true. The first correct hit earns one point. A wrong hit costs one point. The highest score wins.

| Players | Player 1 | Player 2 | Player 3 | Player 4 |
| --- | --- | --- | --- | --- |
| 1 | Space | | | |
| 2 | L | A | | |
| 3 | Space | L | A | |
| 4 | L | P | Q | A |

Use the physical key positions even if your keyboard layout is different. Press **Esc** or tap the pause button to pause, skip a game if allowed, or return to the menu.

Quick Game ends each round after two correct hits or seven attempts across all players. In Custom Game you can choose 1, 2, 3, 4, 5, 10, 20 or 100 points per round. Each round allows up to five extra attempts. An unanswered prompt does not use an attempt. You can also count mistakes toward round progress.

Choose 1, 2, 3, 5, 10, 15, 20 or all of your selected games. If you request fewer games than you selected, the game samples them without replacement. Turning off shuffle puts the chosen games in menu order.

With **Adaptive buttons** enabled, a lead of five points in a duel makes the leader’s button shrink and move. In a three-player game this applies only to Player 1. Missing the moving button flashes orange without a penalty.

<details>
<summary><strong>Game rules and timing by difficulty</strong></summary>

## Games and timing

The bar on the left shrinks from both ends. When it runs out, the prompt changes. The table shows seconds per prompt or move.

| Game | Easy | Medium | Hard | Insane |
| --- | ---: | ---: | ---: | ---: |
| White Screen, 3 Items, 5 Different | 2 | 1 | 0.5 | 0.3 |
| Color Names | 2 | 1 | 0.5 | 0.4 |
| World’s Capitals, Population, Area | 2 | 2 | 1.5 | 1.5 |
| World’s Flags, Illusion (Arrow, T, Tracks) | 3 | 1.5 | 1 | 0.8 |
| ABC | 6 | 4 | 2 | 1 |
| Equations | 4 | 3.5 | 3 | 2.5 |
| Count Shapes | 4 | 4 | 4 | 4 |
| Tic-Tac-Toe, Silhouettes (Animals, Flying, Manmade) | 1 | 0.8 | 0.5 | 0.3 |
| Dice | 4 | 2 | 1.5 | 1 |
| Mouse Cheese | 5.6 | 4.6 | 3.65 | 2.8 |
| Track the Gift (answer window) | 1.5 | 1.5 | 1.5 | 1.5 |

**Track the Gift** uses the same six cards throughout the round. The gift stays visible for 200 ms longer than the other cards. Watch the swaps, then tap only if the gold card hides the gift. An early tap costs a point and the shuffle resumes where it stopped. Each new shuffle starts from the previous layout, even if nobody taps.

| Difficulty | Swaps | Time per swap |
| --- | ---: | ---: |
| Easy | 4 | 500 ms |
| Medium | 6 | 400 ms |
| Hard | 8 | 350 ms |
| Insane | 10 | 250 ms |

When a new timed prompt can be either true or false, the chance of a match is 40% on Easy and Medium, 30% on Hard and 25% on Insane. After eight consecutive misses, each new prompt gains 15 percentage points until a match resets the odds. On a board that fills one cell at a time, the available moves can force an outcome.

**World’s Flags** draws from 115 flags. Each row gives the chance of drawing a flag from each tier. A mismatched name comes from the same tier as the flag. The match probability above is independent of the tier draw.

| Difficulty | Easy (29) | Medium (29) | Hard (29) | Insane (28) |
| --- | ---: | ---: | ---: | ---: |
| Easy | 50% | 25% | 15% | 10% |
| Medium | 20% | 50% | 20% | 10% |
| Hard | 10% | 20% | 50% | 20% |
| Insane | 10% | 15% | 25% | 50% |

White Screen shows the bar only while the screen is white. Other games depend on motion, timing or the changing board.

- **3 Items** and **5 Different** start with one picture visible. **Dice** keeps the dice on screen after a tap without showing the totals.
- **Mouse Cheese** uses a 4×4 maze on Easy through Hard and a 5×5 maze on Insane.
- **Countdown** hides the numbers partway through. Tap at zero or up to 10 seconds later. Even a slightly early tap loses a point. The signed difference replaces the countdown after a hit.
- **Find Circle** hides a slow red circle behind moving squares. **Sad Smiley** asks you to spot a frown among rotating faces. A correct hit reveals the target.
- **Colliding Shapes** counts contact between the actual polygon edges. The center column disappears after a tap. In **Fitting Ball**, decide whether the ball will clear both edges of the gap.
- **Pairs** needs a matching picture in both rows, even if the pictures are not aligned. In **Cars · Find it**, look for the vehicle shown on the right.
- **4 Wins** and **Tic-Tac-Toe** accept horizontal, vertical and diagonal lines. If nobody taps, the board keeps filling. A correct hit highlights the winning line.
- **Positive** starts with blue minus signs. Tap when yellow plus signs outnumber them. The plus signs slide into order and a gap marks the halfway point.

After a hit the game shows the result for 1.7 seconds, or 1.15 seconds with fast feedback. A miss restarts Countdown, Colliding Shapes, Positive and Fitting Ball. Count Shapes keeps the moving shapes and replaces the rule. Other live boards resume after feedback.

</details>

## Languages and offline play

If an older version remains open after an update, close all Tap Rush tabs and reopen it.

The game follows the device language until you choose a language yourself. If the device language is unavailable or unsupported, the game opens in English. Preferences are stored locally. It supports English, Persian, Arabic, Russian, Spanish, Portuguese, German, Turkish, Simplified Chinese, Hindi and French.

## Development

Use Node.js 22 and npm. From the repository root, run

```sh
npm ci
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Run `npm run build` after editing the source. Run `npm test` to rebuild and test the game logic, browser controls and offline behavior. The browser tests use Google Chrome or Chromium installed with `npx playwright install chromium`.

| Command | Output |
| --- | --- |
| `npm run build` | Static PWA in `dist/` and a standalone offline file at `release/TapRush.html` |
| `npm run apk` | The web build, `release/TapRush.apk` and `release/TapRush-PWA.zip` |

### GitHub Pages

[Publish Tap Rush](.github/workflows/pages.yml) runs on pushes to `master` and can also be started from [Actions](https://github.com/MiKoronjoo/tap-rush/actions/workflows/pages.yml). It installs the locked dependencies, builds the web app and publishes only `dist/` to [mikoronjoo.github.io/tap-rush](https://mikoronjoo.github.io/tap-rush/). The repository uses **GitHub Actions** as its Pages source. Generated builds stay out of Git.

### Android

The Windows packaging script uses PowerShell 7.3 or later, JDK 21, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` if the SDK is outside the default Windows SDK directory. The APK runs on Android 8 or later with a current Android System WebView. It bundles the game locally and requests no internet permission.

The package ID is `com.mikoronjoo.taprush`. The script creates a local debug key at `~/.android/taprush-debug.keystore`. Keep it for updates to your test installation. For a public release, use a private release key and increment the version code in `android/AndroidManifest.xml`.

### Add a game or language

Game images live in per-game folders under `drawable/`. To add a flag, place its PNG in `drawable/flags/<tier>/` and pair the filename with its ISO region code in `src/flag-game.js`. The build embeds these images for offline play. The language picker uses separate SVGs.

- Register a generator in `src/modes.js`. It receives `{difficulty, count, lang, t, num}`. Difficulty runs from 0 to 3. Yield frames with `{html, duration, valid, bar, mirror}`, with duration in milliseconds. Use `tick(elapsed, stage, ctx)` for moving scenes and `reveal` for feedback.
- Add the game name and rule under the same ID in `src/i18n.js` and `src/locales.js`. For a new language, include the writing direction, country and capital names, and an SVG flag in `src/flags.js`.
- See `src/engine.js` for scoring and seating, `src/play.js` for input and match flow, and `src/timing.js` for prompt durations.

## License

The original Tap Rush code and documentation are available under the [MIT License](LICENSE). Artwork in `drawable/`, third-party assets, fonts, data and dependencies are excluded. Check the original terms before reusing those materials.

## Credits

Developed by **MiKoronjoo**. Tap Rush was directly inspired by **4 Player Reactor** by **Cool cherry trees**. Thank you for the idea of bringing friends together around a single screen.

Population and Area use data for 57 countries from the [World Bank population series](https://data.worldbank.org/indicator/SP.POP.TOTL) and the [2023 UN World Statistics Pocketbook](https://unstats.un.org/unsd/publications/pocketbook/files/world-stats-pocketbook-2023.pdf). The build bundles the Outfit and Vazirmatn fonts with their licenses.
