# Putting Prepped on Google Play

Rules checked on December 25, 2026. Google changes these, so check the links again
before submitting. The draft answers come from reading the code.

## Before Google will take the app

1. **A company developer account for SparkInnovators.** It needs the D-U-N-S number
   (Google says allow up to 30 days), the company website, a phone number, contact
   emails and a one-time fee. A personal account would first need 12 testers for 14 days.
2. **An Android phone.** The app has never run on one. The microphone, camera,
   keyboard and downloads can't be checked in a browser.
3. **A live privacy policy**, linked from the store listing and inside the app.
4. **The account deletion page live**: https://www.prepped.live/delete-account
   ([rule](https://support.google.com/googleplay/android-developer/answer/13327111)).
5. **A made-up student login and a made-up employer login** for Google's reviewers.

## Draft answers for Play Console

| Question | Draft answer |
| --- | --- |
| Ads | No |
| Target ages | 13 to 15, 16 to 17, and 18 and over. Not under 13. |
| Category | Education or Business. To decide. |
| App access | Login needed. Give both reviewer logins. |
| Data encrypted on the way | Yes |
| People can ask for deletion | Yes, in the app and at the link above |

### Data safety

Google's definitions are [here](https://support.google.com/googleplay/android-developer/answer/10787469).

| Data | Collected | Why |
| --- | --- | --- |
| Name, email, user ID | Yes | Account |
| Other personal details people put in a resume or profile | Yes, optional | Resumes and applications |
| Uploaded resumes and CVs | Yes, optional | Reading the text for the resume tools |
| Resume, letter and interview answer text | Yes | The tools themselves |
| Saved searches, and which features are used | Yes | Saved searches, and usage counts |
| Camera video | No. Eye contact is scored on the phone. | |
| Voice | Prepped gets only the text. The phone's own speech service, usually Google's, hears the audio. Check how to declare this. | Spoken interview answers |

An application goes to the employer the student chose. Text also goes to Groq for
the AI features. Whether Groq counts as a "service provider" or as "sharing"
depends on Prepped's agreement with Groq, so check that before answering.

## Things that could hold up approval

- **Teens.** 13 to 17 can count as children in some places, and then Google's
  [Families rules](https://support.google.com/googleplay/android-developer/answer/9867159)
  can apply. Keep the listing from looking made for under-13s. The app asks people
  to confirm they are 13 or older; Google may prefer that it asks for a birth date.
- **AI.** The [AI content rules](https://support.google.com/googleplay/android-developer/answer/14094294)
  leave out productivity tools that use AI to improve a feature, but Prepped also
  writes whole letters. The Account page has a contact link. Adding a "Report this" link by AI results is the safe choice.
- **Pro.** The app doesn't sell Pro. In the US, Google currently
  [allows other ways to pay and links to a website](https://support.google.com/googleplay/android-developer/answer/15582165),
  but it has reporting and fee programs for them. Check again before adding Pro.
