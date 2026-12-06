# Bookends for iPhone

A plan for a free iPhone app, built from the same code as bookends.day, with reminders and the same privacy promise: nothing ever leaves the device.

## Decisions

- **iPhone first.** Android comes later, from the same project.
- **Free.** No accounts, no subscriptions, no ads, no analytics. An optional tip jar in the app unlocks nothing.
- **Published** under my existing Apple Developer account.
- **Face ID lock**, optional, turned on in Settings.
- **Entries are included in iCloud backups**, so they come along when someone moves to a new phone.
- **Friendly reminder text**, never guilt.

## How it's built

- Wrap the existing site with **Capacitor 8**, the same as numbulus.
- **Bundle every file in the app** (`index.html`, `js/`, `css/`, `data/`, `fonts/`). The app works offline and makes no network requests at all.
- **One codebase.** The website keeps running from the same files. The app checks whether it's running natively and swaps in phone versions of the few pieces that differ (storage, files, reminders, lock).
- **Bundle ID:** `day.bookends.app`.

## Reminders

Use **local notifications** (`@capacitor/local-notifications`), scheduled on the phone. No push server, no device tokens, and no record anywhere of when someone journals.

- **Replaces the calendar reminders.** On the website, the Reminders card in Settings still downloads a calendar file. In the app, it becomes switches for each reminder.
- **Morning and Nightly reminders** go off when each check-in window opens and follow the windows set in Settings. They're rescheduled whenever the windows change.
- **Optional daily log reminder**, at a time the person picks.
- **No reminder for something already done.** Saving a check-in cancels that day's reminder for it. Schedule a week ahead at a time (iOS allows 64 pending) and top up each time the app opens.
- **Ask for notification permission** the first time someone turns a reminder on, not on first launch.
- **Lock-screen text is friendly but private.** Other people can see a lock screen, so the text never includes anything someone wrote and never hints at mental health. For example:
  - "Good morning. Your intention is waiting. ☀️"
  - "Time to wind down with tonight's reflection. 🌙"
  - "Your daily log is ready when you are. 📓"
- **No guilt.** Never "Don't lose your streak!" or "You missed yesterday."

## Storage

Browser storage inside an app isn't guaranteed to stick around, so the app gets its own native storage.

- **Add a `NativeStore`** next to `LocalStore`. The app already reads and writes through `S.store`, so it slots in without touching the rest of the code.
- **Save to `journal.json` in the app's private Application Support folder**, through a small plugin in the app (`BookendsStorePlugin.swift`). Each save writes a complete new file and swaps it in, so a crash mid-save can't leave a half-written journal. The previous save is kept as `journal.prev.json`, and an unreadable journal is kept aside and never saved over.
- **iCloud:** Application Support is included in the phone's iCloud backup by default, which is what we want. This is a backup, not live syncing: entries move to a new phone when it's restored from a backup, but an iPhone and an iPad won't stay in sync.
- **Lock the files** with iOS file protection, so they're encrypted while the phone is locked. Reminders are scheduled ahead of time, so nothing needs to read them in the background.
- **No 5 MB limit,** and none of Safari's wipe-after-a-week risk.
- **First launch:** if the app's web view already has data from a test build, copy it into native storage once.

## Moving from the website

The app can't see Safari's storage. People move their entries with the existing backup and restore: download a backup on bookends.day, then choose it in **Settings → Restore / import** in the app. The existing **Choose file…** button already opens the Files app.

## Files and sharing

Browser downloads don't work inside an app, so `saveFile` gets a phone version.

- **Backups, the AI file and the provider report** open the share sheet (`@capacitor/share`), so people can save to Files, AirDrop or send them.
- **The provider report** goes through the share sheet too. It isn't printed from inside the app.
- **Phone links:** make sure 988 and the other helplines open the dialer, and that links to outside sites open in Safari, not inside the app.

## Face ID lock

- **Off by default.** Turned on with **Lock with Face ID** in Settings.
- **When it locks:** on launch, and when returning to the app after it's been in the background for more than a minute.
- **Falls back to the phone's passcode** if Face ID fails or isn't set up.
- **Hide the screen in the app switcher** whenever the app goes to the background, whether or not the lock is on, so a journal entry never shows in the app switcher.
- Use a maintained biometric plugin that supports Capacitor 8.

## Tip jar

- **App only.** A "Leave a tip" card on the About page, just above Open source. The website has none.
- **Three one-time tips** through In-App Purchase (consumables), set up in App Store Connect:
  - `day.bookends.app.tip.small`, $1.99
  - `day.bookends.app.tip.medium`, $4.99
  - `day.bookends.app.tip.large`, $9.99
- **StoreKit directly** (`BookendsTipsPlugin.swift`), no third-party SDK, so the privacy label stays "Data Not Collected." Apple handles the payment, and Bookends keeps no record of who tipped.
- **Unlocks nothing,** and there's no badge for tipping.
- **Testing:** `app/ios/App/Bookends.storekit` has the three tips. In Xcode, choose it under **Product → Scheme → Edit Scheme → Run → Options → StoreKit Configuration**, then run from Xcode.

## App Store

- **Privacy label: Data Not Collected.** True as long as the app makes no network requests and has no analytics. Check it with a network capture before each release.
- **Not a wrapped website.** Offline use, reminders, Face ID, native storage and the share sheet make it a real app (Guideline 4.2). numbulus already got through review this way.
- **Health and wellness:** keep the "not a substitute for care" wording and the crisis resources on the About page and in the daily log. Make no medical claims in the listing.
- **Age rating:** answer the questionnaire carefully. The daily log asks about substance use, self-harm and suicidal thoughts, and the skills touch on medical and treatment topics.
- **Review notes:** explain that everything stays on the device, that there's no account to sign in with, and where the crisis resources are.
- **Listing:** name "Bookends: Intentions & Reflections." Screenshots show Today, a check-in, the daily log, Skills and History. Lead with "Private by design. Nothing leaves your phone."

## Phases

1. **Wrapper:** Capacitor project, bundled files, app icon and launch screen, running on a phone.
2. **Storage:** `NativeStore`, safe writes, file protection, and a test that a restored backup and a restored iPhone both bring every entry back.
3. **Files:** share sheet for downloads, phone and outside links.
4. **Reminders:** local notifications, the new Reminders card, cancelling a reminder once that check-in is done.
5. **Face ID lock** and hiding the screen in the app switcher.
6. **Release:** TestFlight, store listing, privacy label, age rating, review notes, submit.
7. **Later:** Android from the same project.

## Testing

Everything in [TESTS.md](../TESTS.md), plus:

- [ ] Fresh install: welcome, setup and first check-in work with no network (turn on airplane mode).
- [ ] A network capture shows no requests at all.
- [ ] Entries survive force-quitting, rebooting and updating the app.
- [ ] A backup from bookends.day restores fully in the app, and the reverse.
- [ ] Restoring a new iPhone from an iCloud backup brings every entry back.
- [ ] Reminders go off at the start of each window, follow changes to the windows, and skip check-ins already done.
- [ ] Lock-screen reminders show nothing personal.
- [ ] Face ID lock works on launch and after a minute in the background, falls back to the passcode, and the app switcher never shows an entry.
- [ ] The share sheet works for the backup, the AI file and the provider report.
- [ ] 988 and the helpline numbers open the dialer.
- [ ] Larger text sizes and VoiceOver work in the app, as they do on the website.
