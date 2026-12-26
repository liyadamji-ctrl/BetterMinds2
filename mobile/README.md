# Prepped for iPhone and Android

A React Native app (Expo) that uses the same accounts, database and API as the
website. It never talks to the database directly: every request goes to
`/api/*` with the person's Supabase access token (`src/lib/api.ts`).

## Run it on your iPhone

You need a Mac with [Xcode](https://apps.apple.com/app/xcode/id497799835) and
[Node.js](https://nodejs.org) 22.13 or newer. A free Apple ID is enough for testing.

1. In Xcode, open Settings > Accounts and add your Apple ID.
2. Plug in your iPhone, tap Trust, and turn on Settings > Privacy & Security >
   Developer Mode.
3. In Terminal, from this folder:

   ```bash
   npm install
   npm run iphone-test
   ```

4. Pick your iPhone when asked. The first build takes a while.

`iphone-test` installs "Prepped Test" with its own ID, and uses
https://tryprepped.vercel.app. Plain-language steps: `docs/iphone-install.md`.

With a free Apple ID the app stops opening after 7 days. Run step 3 again.

To use another server, set `EXPO_PUBLIC_API_URL` (for example
`http://YOUR-MAC-IP:3000`). It defaults to https://www.prepped.live.

## Run it on an Android phone

Not tried on a real phone yet. You need
[Android Studio](https://developer.android.com/studio) and Node.js 22.13 or newer.
Turn on USB debugging in the phone's developer options, plug it in, then run
`npm install` and `npm run android -- --device` from this folder. An emulator from
Android Studio works too. What Google Play asks for is in `docs/google-play.md`.

## How it's laid out

The app is meant to look and work exactly like the website on a phone. When a
page changes on the website, change it here too.

- `src/app/` has one file per page, at the same addresses as the website.
  `_layout.tsx` decides who sees which.
- `src/components/Shell.tsx` has the header, side menu and page frames.
- `src/components/ui.tsx` has the shared text, buttons, cards and fields.
- `src/lib/theme.tsx` has the light and dark colors, matching `globals.css`.
- Resume layouts, interview types and scoring, internship and program links, and
  email templates are imported from the website's `src/features`, so both match.
- The interview camera is the website's `/camera-check` page in a web view, so
  both score eye contact the same way. It can't be tested in the simulator.

## Where it differs from the website, on purpose

- People confirm they are 13 or older before using the app.
- `useAskAi()` asks permission before anyone's text goes to the AI provider.
- The Account page can delete the account and withdraw the AI permission.
- Downloads open the share sheet, and dropdowns use the iPhone's own menu
  or a matching list on Android.
- Spoken answers become text on the iPhone itself where it can. Android uses the
  phone's speech service, usually Google's.
- There is no session recording.
- The Account page links to the privacy policy and support email, and job pages have a
  "Report this job" link, because Apple looks for both.
- Employers see who gets their applicants' text before screening with AI, and
  students are told about it when they apply.
- Forgotten passwords are changed on the website, from the link in the email.

## Not built yet

Google and Apple sign-in, which need the Apple developer account, and Pro.
