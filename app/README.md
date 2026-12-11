# Bookends for iPhone and iPad

The Bookends app is the same website as [bookends.day](https://bookends.day), wrapped with [Capacitor](https://capacitorjs.com) and bundled inside the app. There's one codebase: the website in the folder above is the source of truth, and everything app-specific lives here in `app/`.

The app works offline and makes no network requests. Like the website, it has no accounts, no analytics and no ads, and nothing anyone writes leaves their device.

- **App Store:** [apps.apple.com/app/id6843797557](https://apps.apple.com/app/id6843797557) (live once the app is released)
- **Bundle ID:** `day.bookends.app`
- **Plan and decisions:** [docs/mobile-app.md](../docs/mobile-app.md)

## What you need

- A Mac with Xcode
- Node.js
- An Apple Developer account (signing uses automatic signing with the team in the Xcode project)

## Build and run

```sh
cd app
npm install
npm run sync   # copies the website into app/www, then updates the Xcode project
npm run open   # opens the project in Xcode
```

Then pick a device or Simulator in Xcode and press Run. To run on a connected device from the command line instead:

```sh
npx cap run ios --list                 # lists devices and their IDs
npx cap run ios --target <device-id>
```

Run `npm run sync` after every change to the website. Never edit files in `app/www` or `app/ios/App/App/public`: they're replaced on every sync.

| Script | What it does |
| --- | --- |
| `npm run build` | Copies the website into `app/www` (`scripts/copy-web.sh`) |
| `npm run sync` | `build`, then `npx cap sync ios` to copy it into the Xcode project |
| `npm run open` | Opens the Xcode project |

## What's in this folder

```
app/
  package.json            Capacitor 8 and the scripts above
  capacitor.config.json   App name, bundle ID, background color
  scripts/copy-web.sh     Copies the website into www/ and turns on edge-to-edge drawing
  resources/              Source images for the app icon and launch screen
  www/                    The copied website (not committed)
  ios/                    The Xcode project
    App/Bookends.storekit       Test tips for running in Xcode
    App/App/*.swift             The app's own plugins (below)
```

`copy-web.sh` copies `index.html`, `css/`, `js/`, `data/`, `fonts/` and the icons. In the app's copy only, it adds `viewport-fit=cover` to `index.html`, so the app draws edge to edge and the CSS pads around the notch and Home indicator with `env(safe-area-inset-*)`. The website never gets that setting, so those paddings are zero there.

It also writes the current commit's short hash into the app's copy of `app.js` (`scripts/stamp-build.sh`), so About shows something like `v1.0.1-6fc34c2`. A `-dirty` ending means the build had uncommitted changes. Build from a clean checkout before uploading, so the hash points at a real commit.

## How the app differs from the website

`js/app.js` checks `IS_NATIVE` (true when Capacitor says it's running natively) and swaps in app versions of a few pieces. `<html>` also gets a `native` class for CSS.

| On the website | In the app |
| --- | --- |
| Entries in browser storage (`LocalStore`) | A private journal file (`NativeStore`), encrypted while the device is locked and included in the iCloud backup |
| Downloads | The share sheet (Save to Files, iCloud Drive, AirDrop) |
| Calendar-file reminders | Local notifications, scheduled on the device |
| Home Screen tips and the "Right at Home" badge | Hidden |
| No lock | Optional Face ID lock, and the screen is hidden in the app switcher |
| No tip jar | An optional tip jar on the About page (In-App Purchase) |

## The app's plugins

The native pieces are small Capacitor plugins written in Swift, in `ios/App/App/`, with no third-party code. They're registered in `MainViewController.swift`. Because the website is plain JavaScript with no bundler, `app.js` calls them through Capacitor's bridge:

```js
window.Capacitor.nativePromise("BookendsStore", "read", {});
```

| Plugin (JS name) | File | What it does |
| --- | --- | --- |
| `BookendsStore` | `BookendsStorePlugin.swift` | Reads and writes `journal.json` in Application Support. Safe writes, a safety copy (`journal.prev.json`), and it never saves over an unreadable journal |
| `BookendsLock` | `BookendsLockPlugin.swift` | Face ID, Touch ID or passcode check for the app lock |
| `BookendsReminders` | `BookendsRemindersPlugin.swift` | Asks for notification permission and replaces the scheduled reminders |
| `BookendsShare` | `BookendsSharePlugin.swift` | Hands a file to the share sheet, then deletes the temporary copy. Also turns the provider report into a PDF (Letter, or A4 in metric countries) |
| `BookendsTips` | `BookendsTipsPlugin.swift` | Loads and buys the tips with StoreKit 2 |

`AppDelegate.swift` covers the screen while the app is in the background, so entries never show in the app switcher.

**To add a plugin:** create the Swift file in `ios/App/App/`, add it to the App target in Xcode, and register it in `MainViewController.capacitorDidLoad()`.

## Testing

Run everything in [TESTS.md](../TESTS.md), plus the app checks at the end of [docs/mobile-app.md](../docs/mobile-app.md). Some tips:

- **Tips:** in Xcode, choose **Product → Scheme → Edit Scheme → Run → Options → StoreKit Configuration → Bookends.storekit**, then run from Xcode. Purchases are simulated and nothing is charged. This only works when running from Xcode, not `npx cap run`.
- **Face ID in the Simulator:** **Features → Face ID → Enrolled**, then **Matching Face** or **Non-matching Face**.
- **Reminders:** turn one on, then set that check-in window to start a few minutes from now in Settings, and lock the device.
- **Older iPadOS:** some versions ignore flexbox inside `<button>` elements. If something that should be colored or sized shows up empty only on an older device, that's the first thing to check.
- **No network:** turn on airplane mode. Nothing should change.

## Releasing an update

1. Merge your changes, then run `npm run sync`.
2. In Xcode, bump the version under **App target → General → Identity**:
   - **Version** (`MARKETING_VERSION`), for example 1.0.1. It must match the version you create in App Store Connect.
   - **Build** (`CURRENT_PROJECT_VERSION`). It must go up with every upload, even for the same version.
3. Choose **Any iOS Device (arm64)**, then **Product → Archive**.
4. In the Organizer, choose **Distribute App → App Store Connect → Upload**.
5. In App Store Connect, add the new version, select the build, and test it on TestFlight.
6. Submit for review.

## App Store Connect

| | |
| --- | --- |
| Name | Bookends: Daily Check-ins |
| Subtitle | Intentions & Reflections |
| Categories | Health & Fitness, Lifestyle |
| Age rating | 13+ |
| Privacy label | Data Not Collected |
| Privacy policy | [bookends.day/privacy](https://bookends.day/privacy) (`privacy.html`) |
| Support | [bookends.day/support](https://bookends.day/support) (`support.html`) |
| Availability | Free, everywhere except mainland China |

**Tips** are consumable In-App Purchases. The IDs must match `TIP_IDS` in `js/app.js` and `Bookends.storekit`:

| Product ID | Price |
| --- | --- |
| `day.bookends.app.tip.small` | $1.99 |
| `day.bookends.app.tip.medium` | $4.99 |
| `day.bookends.app.tip.large` | $9.99 |

**If the app's data practices ever change** (analytics, a crash reporter, any outside service), update the App Privacy answers and `privacy.html` before releasing it.

## Updating Capacitor

The app stays on Capacitor 8 for now. To pick up fixes within 8:

```sh
npm install @capacitor/core@^8 @capacitor/ios@^8
npm install -D @capacitor/cli@^8
npm run sync
```

`package.json` overrides `tar` to a patched version, because Capacitor's command line still depends on an older one with known security issues. It's only used on your Mac to unpack Capacitor's templates and never goes into the app. Remove the override once Capacitor updates `tar` itself, and check that `npm audit` stays clean.

## Troubleshooting

- **Signing errors:** open the project with `npm run open`, go to **Signing & Capabilities**, and check that the team is selected.
- **The app shows an old version of the website:** run `npm run sync` again.
- **A build won't attach to a version in App Store Connect:** the Xcode Version must match the App Store Connect version exactly (1.0.0 isn't the same as 1.0).
