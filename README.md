# Cubicle Quest

Office XP tracker. **This repository is private**: only the owner sees this code.

Live site: https://cubiclelegends.com (Firebase Hosting custom domain; backup address https://office-odyssey-71796.web.app)

## The domain

cubiclelegends.com is connected to Firebase Hosting (Hosting > custom domains). Its DNS records live at the registrar where it was bought: keep the TXT and A records Firebase asked for (and the www record), and keep the domain's yearly renewal paid, or the site goes offline. www.cubiclelegends.com forwards to cubiclelegends.com. Authorized domains (Firebase Authentication) and the API key's website list include both.

## How an upload goes live

Every commit to `main` runs `.github/workflows/deploy.yml` on GitHub's servers:

1. `minify.js` reads `index.html` and writes `public/index.html`: the code minified (comments removed, names shortened, one long line). It stops the deploy, and the live site stays as it was, if the Firebase config line is missing or the code has a mistake.
2. The Firebase action publishes the `public` folder to Firebase Hosting (project `office-odyssey-71796`), using the deploy key stored in Settings > Secrets and variables > Actions.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The app. Readable master copy, with the Firebase config pasted in. |
| `minify.js` | Deploy step: makes the public, minified copy. |
| `firebase.json` | Firebase Hosting settings: publish `public/`, tell search engines not to list the site (noindex), always check for a newer version (no-cache). |
| `.github/workflows/deploy.yml` | The GitHub Action that runs on every commit to `main`. |

## Updating

1. Add file > Upload files > drop in the new `index.html` > Commit changes.
2. Actions tab: wait for the green check (about a minute).
3. Refresh the site.

To undo a bad update: Firebase console > Hosting > Release history > the previous release > Rollback.

To redeploy without uploading anything: Actions tab > Deploy to Firebase Hosting > Run workflow.

## Quests, coins and the shop (app version zi)

Each character's quests, coins, unlocked shop items and login streak are saved as one item (`qs`) in that character's own document, like their profile, so no Firestore rules change was needed. Version zj adds nameplates (saved with the office look) and more hats: 45 items in all; the privacy policy lists what quests save. Version zk pays coins for beating a highscore (10 to 40 by difficulty, once per game and difficulty a day), saved in the same record; battle XP no longer counts as giving XP. Version zl makes the wood nameplate the free default (bronze, silver and gold are in the Shop). Version zm grows the Shop to 69 items and moves the crown, halo, cape, trophy and throne into it (kept free by anyone already using them). Coins come only from quests and only buy looks. The shop can take paid items later; that needs Google Play Billing, a Cloud Function on the Blaze plan to check purchases, and a rules update (see the plan's Publishing on Google Play section).

## Free plan limits

The limit reached first is Firestore reads (50,000 a day, shared by every save file; resets at midnight Pacific). Check Firebase console > Firestore Database > Usage once a week. Since version x the app downloads only what changed since each device's last visit (with the light-sync Firestore rules published), so this stays low. Version zh trims more: game runs that aren't a new best write nothing, players load the leaderboard scores only when they open the Leaderboard or a game, hidden tabs pause after 2 minutes and catch up once, Firebase's clock is checked every 3 hours, and the safety-net full download is monthly; if it climbs past about 35,000 on busy days, check those rules first. Hosting allows 360 MB a day (the page is about 155 KB as sent); the online dots allow 100 open tabs at once.

## Leaderboard scores

Scores are protected by the Firestore rules: a new best is accepted only from a run that really started (a ticket stamped with Firebase's clock), only after enough time to earn it, and only up to the game's highest possible score. There are no ceilings and nothing waits for approval (app version zf with the rules of 2026-12-11): a new best goes straight onto the board, with no admin online. Admins remove a single score with the ✕ on the Leaderboard tab, and can put lost scores back in Settings > Admin settings > Leaderboard (RECOVER OLD SCORES).

With the rules from before 2026-12-11, the rules still checked each save file's ceilings. If those were low, zf saves the score as waiting instead, and it goes on the board by itself the next time an admin opens the app. Publishing the current rules ends that.

## Settings and the light-sync bug (fixed in app version zb)

Before version zb, a device that loads only changes could replace the save file's settings with the defaults when two saves came close together (for example editing two ceilings). That switched off protected scores (blank leaderboards, Leaderboard section missing from Admin settings) and reset other settings; the scores themselves were kept. zb fixes it and switches protected scores back on the first time an admin opens each save file. After uploading zb: everyone reloads, an admin opens each save file once, then checks every value in Settings > Admin settings.

## Renaming the app (e.g. Cubicle Legends)

- The visible name (tab title, header, sign-in screen, banner, privacy policy) changes with a new `index.html` from Claude. Each save file's TITLE is changed in Settings by an admin, or by a one-time switch in the app.
- Never change these internal labels: the `cubicle-quest|` password scrambling text, the Firebase team label `cubicle-quest-team`, browser setting names starting `xpq_`, the project ID `office-odyssey-71796`, the backup name `cubiclequestexport.json` (or accept both names).
- GitHub: don't rename this repository while the old GitHub Pages address is still in use (Pages sites aren't redirected after a rename). Once the repository is private and Pages is off, renaming is safe; secrets and the workflow move with it.
- Firebase: Project settings > Public-facing name (shown in emails); Authentication > Templates. The address is already cubiclelegends.com, so no new Hosting site is needed.
- Before Google Play: settle the final name (the package name can never change) and add a privacy contact email.

## Installable app and Google Play

`minify.js` also writes `manifest.webmanifest`, the icons, `sw.js` (shows an offline page when there's no connection; caches nothing else) and `offline.html`, so the site can be installed and wrapped for Google Play (a Trusted Web Activity, e.g. made with PWABuilder). Once Play Console gives you the app signing key's SHA-256 fingerprint, upload `assetlinks.json` to the root of this repo; the deploy puts it at `/.well-known/assetlinks.json` (a broken file stops the deploy). Links that work without signing in: `https://cubiclelegends.com/#privacy`, `#delete-account`, `#rules`. Suggested package name: `com.cubiclelegends.app` (permanent once uploaded). The store icon and feature graphic are in the package's `google-play` folder. Full steps: Deployment Plan, "Publishing on Google Play". Never upload the Android signing key here.

## Kept outside this repo

- Firestore rules: Firebase console > Firestore Database > Rules (`cubicle-quest-rules.txt`, header "(rules 2026-12-11: app 2026-12-07 y and later)").
- Realtime Database rules (online dots): Firebase console > Realtime Database > Rules (`cubicle-quest-dots-rules.json`).
- Never upload backup exports from Admin settings, service account keys, the Android signing key or passwords here.
