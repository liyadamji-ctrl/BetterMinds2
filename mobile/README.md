# Prepped for iPhone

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
   npm run ios -- --device
   ```

4. Pick your iPhone when asked. The first build takes a while.

With a free Apple ID the app stops opening after 7 days. Run step 3 again.

To use another server, set `EXPO_PUBLIC_API_URL` (for example
`http://YOUR-MAC-IP:3000`). It defaults to https://www.prepped.live.

## How it's laid out

- `src/app/` has one file per screen. `_layout.tsx` decides who sees which.
- `src/components/ui.tsx` has the shared buttons, cards and fields.
- `src/lib/theme.ts` has the colors, matching `globals.css` on the website.
- Resume questions and layouts come from the website's
  `src/features/resume-builder/formats`, so both always match. Interview types
  and scoring come from `src/features/interview` the same way.
- The interview camera is the website's `/camera-check` page in a web view, so
  both score eye contact the same way. It can't be tested in the simulator.

## Rules to keep

- Ask with `AiPermission` before sending anyone's text to the AI provider.
- People must confirm they are 13 or older before using the app.
- Deleting an account must stay available on the Account tab.

## Not built yet

Internships, programs, email templates, the employer side, and Google and Apple
sign-in.
