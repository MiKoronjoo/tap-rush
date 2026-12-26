# Tap Rush

[Play in your browser](https://mikoronjoo.github.io/tap-rush/) · [راهنمای فارسی](README.fa.md)

Tap Rush is a reaction game for **one to four players on one screen**. Watch the middle of the screen and hit your button as soon as the rule is true. In one round you might spot a sad face in a crowd. In the next, you might have to count down to zero after the numbers disappear.

Version 1.4 includes 29 games, four difficulty levels, touch and keyboard controls, and light, dark and system themes. Play solo to practice or share a phone, tablet or computer with friends.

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

## Games and timing

The bar on the left shrinks from both ends. When it runs out, the prompt changes. The table shows seconds per prompt or move.

| Game | Easy | Medium | Hard | Insane |
| --- | ---: | ---: | ---: | ---: |
| White Screen, 3 Items, 5 Different | 2 | 1 | 0.5 | 0.3 |
| Color Names | 2 | 1 | 0.5 | 0.4 |
| World’s Capitals, Population, Area | 2 | 2 | 1.5 | 1.5 |
| World’s Flags, Illusion (Arrow, T, Tracks) | 3 | 1.5 | 1 | 0.8 |
| ABC | 6 | 4 | 2 | 1 |
| Equations, Count Shapes | 4 | 4 | 4 | 4 |
| Tic-Tac-Toe, Silhouettes (Animals, Flying, Manmade) | 1 | 0.8 | 0.5 | 0.3 |
| Dice | 4 | 2 | 1.5 | 1 |
| Mouse Cheese | 5.6 | 4.6 | 3.65 | 2.8 |

White Screen shows the bar only while the screen is white. Other games depend on motion, timing or the changing board.

- **Countdown** hides the numbers partway through. Tap at zero or up to 10 seconds later. Even a slightly early tap loses a point. The signed difference replaces the countdown after a hit.
- **Find Circle** hides a slow red circle behind moving squares. **Sad Smiley** asks you to spot a frown among rotating faces. A correct hit reveals the target.
- **Colliding Shapes** counts contact between the actual polygon edges. The center column disappears after a tap. In **Fitting Ball**, decide whether the ball will clear both edges of the gap.
- **Pairs** needs a matching picture in both rows, even if the pictures are not aligned. In **Cars · Find it**, look for the vehicle shown on the right.
- **4 Wins** and **Tic-Tac-Toe** accept horizontal, vertical and diagonal lines. If nobody taps, the board keeps filling. A correct hit highlights the winning line.
- **Positive** starts with blue minus signs. Tap when yellow plus signs outnumber them. The plus signs slide into order and a gap marks the halfway point.

After a hit the game shows the result for 1.7 seconds, or 1.15 seconds with fast feedback. A miss restarts Countdown, Colliding Shapes, Positive and Fitting Ball. Count Shapes keeps the moving shapes and replaces the rule. Other live boards resume after feedback.

## Install and play offline

Open [Tap Rush](https://mikoronjoo.github.io/tap-rush/) and let it finish loading once. Use **Install** or **Add to Home Screen** in a compatible browser. The PWA caches the game for offline use. If an older version remains open after an update, close all Tap Rush tabs and reopen it.

The game follows the browser language on first launch and stores preferences locally. It supports English, Persian, Arabic, Russian, Spanish, Portuguese, German, Turkish, Simplified Chinese, Hindi and French.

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

The package ID is `game.taprush.local`. The script creates a local debug key at `~/.android/taprush-debug.keystore`. Keep it for updates to your test installation. For a public release, use a private release key and increment the version code in `android/AndroidManifest.xml`.

### Add a game or language

- Register a generator in `src/modes.js`. It receives `{difficulty, count, lang, t, num}`. Difficulty runs from 0 to 3. Yield frames with `{html, duration, valid, bar, mirror}`, with duration in milliseconds. Use `tick(elapsed, stage, ctx)` for moving scenes and `reveal` for feedback.
- Add the game name and rule under the same ID in `src/i18n.js` and `src/locales.js`. For a new language, include the writing direction, country and capital names, and an SVG flag in `src/flags.js`.
- See `src/engine.js` for scoring and seating, `src/play.js` for input and match flow, and `src/timing.js` for prompt durations.

## Credits

Developed by **MiKoronjoo**. Tap Rush was directly inspired by **4 Player Reactor** by **Cool cherry trees**. Thank you for the idea of bringing friends together around a single screen.

The geography games use data for 57 countries from the [World Bank population series](https://data.worldbank.org/indicator/SP.POP.TOTL) and the [2023 UN World Statistics Pocketbook](https://unstats.un.org/unsd/publications/pocketbook/files/world-stats-pocketbook-2023.pdf). The build bundles the Outfit and Vazirmatn fonts with their licenses.
