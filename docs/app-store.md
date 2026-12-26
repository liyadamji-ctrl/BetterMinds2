# App Store Connect answers

Drafted December 26, 2026 from the code and Apple's current pages. Read them before
you submit, because you are the one confirming they're true.

## Words

| Field | Text |
| --- | --- |
| Name (30 max) | Prepped: Resume & Interview |
| Subtitle (30 max) | Your first job starts here |
| Keywords (100 max) | `first job,student,cover letter,internship,summer job,teen,career,cv,practice,mock,builder,part time` |
| Category | Business. Second: Education |
| Price | Free |
| Support address | A page with your contact email. https://www.prepped.live has none today, so the privacy page works once it's live. |
| Privacy policy | https://www.prepped.live/privacy |

Description:

> Never had a job? You still have a resume in you.
>
> Prepped helps students make a first resume, get feedback and practice for the interview.
>
> - Build a resume step by step, even with no experience
> - See what to fix for the job you want
> - Practice interview questions out loud or by typing
> - Draft a cover letter from your resume, then make it yours
> - Look for internships, and apply to jobs posted on Prepped
>
> Feedback and drafts come from AI and can be wrong, so check them before you send anything. Prepped asks before sharing your text with its AI provider.
>
> Free to start. For ages 13 and up.

## Age rating

[How to set it](https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating)
and [what each question means](https://developer.apple.com/help/app-store-connect/reference/age-ratings).

| Question | Answer |
| --- | --- |
| Parental controls, age assurance | No. People tick a box saying they're 13 or older, which isn't age checking. |
| User-generated content | Yes. Employers write job posts that every student can see. |
| Social media, messaging, shared location, advertising | No |
| Unrestricted web access | No. The app only opens set links. |
| Every mature, medical, sexual, violent and chance-based question | None |
| Override to a higher rating | 13+, to match Prepped's minimum age |

## App privacy

[Apple's definitions](https://developer.apple.com/support/app-privacy-on-the-app-store).
Tracking: **No**, for everything. Linked to the person: **Yes**, for everything below.

| Data | Why |
| --- | --- |
| Name, email address | App functionality |
| Phone number, other contact info (only if they put it in a resume or profile) | App functionality |
| Other user content (resumes, letters, interview answers and scores, applications) | App functionality |
| Search history (saved searches) | App functionality |
| User ID | App functionality |
| Product interaction (which features are used) | Analytics |

Not collected: photos or video, audio, location, contacts, payment details, device ID.
The camera is scored on the phone, and only the scores are saved. Speech is turned into
text by the iPhone or Apple, and Prepped gets only the text. The app has no session recording.

## For Apple's reviewer

Make two accounts at Prepped with emails you can open, and finish setup on both. Type the
logins into App Store Connect only. Never put them in the code or a chat.

1. **Student:** made-up name, one finished resume, one resume review, AI sharing left off so the reviewer sees the question.
2. **Employer:** a company name you're allowed to use, and one open job that is clearly labelled as a test. Close it after approval.

Paste this into Notes, with the logins in the boxes above it:

> Prepped helps students build resumes, practice interviews and apply to jobs. The first login is a student and the second is an employer.
>
> AI: before any text goes to our AI provider, Groq, the app names Groq, says what is sent and asks for permission. It can be turned off in Account.
> Camera and microphone: optional, only in Interview practice. Video stays on the phone and no audio is saved.
> Delete account: menu, Account, Delete account.
> Report a job: the link at the bottom of any job page. We remove posts that break our terms and close those accounts.
> The app sells nothing and has no paid features at this time.

That last line is only true while website payments are off. See below.

## Must be true before you submit

- [ ] www.prepped.live runs the current version
- [ ] The privacy policy is live and names whoever runs Prepped (see below)
- [ ] Sign-up and reset emails arrive (`docs/email-setup.md`)
- [ ] The app was tested on a real iPhone, and the screenshots still match it
- [ ] The build uses the ID `live.prepped.app`, not Prepped Test

**Screenshots** are 1320 x 2868, made from the browser version with made-up people. Apple
wants them to show the real app, so compare them with the iPhone first.

**Who runs Prepped.** The store will show Liya's legal name as the seller. The privacy and
terms drafts name one company. They should name the person or company that really runs
Prepped on the day they go live, and change when the app moves to the LLC. Moving it is
possible [after one version is on the store](https://developer.apple.com/help/app-store-connect/transfer-an-app/app-transfer-criteria).

**Pro.** [Apple's rules](https://developer.apple.com/app-store/review/guidelines/) (3.1.1 and
3.1.3(b)) say a subscription that unlocks things in the app must also be sold through Apple
inside the app. Today, turning on website payments would make the app say "upgrade to
Prepped Pro" and honor Pro bought on the website, without selling it. Add Apple's payments
to the app before turning website payments on, or change what the app does first.
