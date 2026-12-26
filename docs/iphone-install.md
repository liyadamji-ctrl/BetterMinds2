# Put Prepped on your iPhone

About an hour the first time, and most of that is waiting. It costs nothing.
Nobody has run the app on a real iPhone yet, so if a step looks different, stop and
send Claude a screenshot.

## The day before

1. On your Mac, install [Xcode](https://apps.apple.com/app/xcode/id497799835). It's a big download.
2. Open Xcode once and let it finish installing. If it asks what to add, pick iOS.
3. Install [Node.js](https://nodejs.org). Take the version marked LTS.

## Get the app's files

1. Open [the code page](https://github.com/liyadamji-ctrl/betterminds2). Click the green **Code** button, then **Download ZIP**.
2. Double-click the ZIP in Downloads. You'll get a folder called `betterminds2-main`, or something close to it.

## Get your iPhone ready

1. Plug your iPhone into your Mac. Tap **Trust** on the phone.
2. In Xcode, open **Settings**, then **Accounts**, and add your Apple ID.
3. On the phone, open **Settings**, then **Privacy & Security**, then **Developer Mode**.
   Turn it on and restart. If it isn't there, open Xcode with the phone plugged in and look again.

## Install it

1. Open **Terminal** on your Mac. Type `cd` and a space, drag the `mobile` folder from
   inside `betterminds2-main` into the window, and press Return.
2. Paste this and press Return. It takes a few minutes:

   ```bash
   npm install
   ```

3. Paste this and press Return. The first time can take 15 minutes or more:

   ```bash
   npm run iphone-test
   ```

4. If it asks to install CocoaPods, say yes. If it asks for a device or a team, pick your iPhone and your name.
5. If the phone says "Untrusted Developer", open **Settings**, **General**,
   **VPN & Device Management**, tap your Apple ID and tap **Trust**.

You'll see an app called **Prepped Test**. It uses your real Prepped account. With a free
Apple ID it stops opening after 7 days. Run step 3 again to bring it back.

## Try these

Use a new account, not your own.

- [ ] Sign up, and get the email
- [ ] Forgot password, and get the email
- [ ] Build a resume and type in every box. Does the keyboard cover anything?
- [ ] Upload a resume and get feedback
- [ ] Download a resume as a PDF and as Word
- [ ] Practice interview: answer out loud
- [ ] Practice interview: turn the camera on
- [ ] Write a cover letter
- [ ] Apply to a job
- [ ] Turn on airplane mode and tap around. Does it tell you what's wrong?
- [ ] Delete the new account

Screenshot anything weird and send it to Claude.
