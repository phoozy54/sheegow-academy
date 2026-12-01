 # Play Store listing — draft (local only)

> Status: **draft for owner review**. Nothing here is published. No credentials,
> passwords, keystore material or reviewer secrets are included.

## Short description (≤ 80 characters)

Learn English live with expert teachers — real-time classes, chat and practice.

## Full description

Sheegow Academy teaches English through **live, interactive online classes** —
not recorded videos. Join a real classroom in your browser or in this app: your
teacher explains the topic, you practise out loud, and classmates ask and answer
questions in real time.

**What you can do**

- Join live video classes with camera, microphone, chat and hand-raise.
- Browse courses taught by real teachers, from beginner foundations to IELTS,
  workplace English, business writing, interviews and public speaking.
- Track your progress, assignments, quizzes, notes and certificates.
- Learn in English, Somali or Arabic (EN / SO / AR interface).
- Study on a phone: larger controls, mobile-first layout and an offline banner
  when the network drops.
- Manage your account and delete it yourself from Profile → Danger zone.

**Live classes need a stable connection and, for speaking practice, a camera and
microphone.** You can still join as a viewer if you deny those permissions.
Paid classes require enrolment and completed payment before joining.

Founded by Ciise Mohamed Sheeq (SHEEGOW), an English language expert with 15
years of teaching experience.

Privacy policy: https://www.sheegowacademy.com/privacy
Account deletion: https://www.sheegowacademy.com/delete-account

## Permission explanations (copy into Play Console)

- **CAMERA / RECORD_AUDIO / MODIFY_AUDIO_SETTINGS** — used only when you join a
  live class and choose to speak on camera. Denying them still lets you join as
  a viewer.
- **ACCESS_NETWORK_STATE** — shows the offline / weak-network banner.
- **INTERNET** — loads the live classroom and chat.
- **POST_NOTIFICATIONS** — declared for future use; no push provider is wired
  up in this release.

## Data Safety summary (verify against live flows before submitting)

Collected: name, email, phone/WhatsApp number, class level, schedule and teacher
feedback. Auth uses httpOnly JWT session cookies; live chat uses a short-lived
token; course uploads use a short-lived signed URL. Analytics are allow-listed
events in structured logs, gated by consent. Providers: Vercel hosting logs,
Cloudinary image delivery and the separate chat service. App data is excluded
from device backups (`android:allowBackup="false"` plus explicit exclusion
rules for Android 12+ and older devices).
Do **not** declare "no data collected".

## Reviewer access

Use the existing student account `play.reviewer@sheegowacademy.com`. Supply the
password from the gitignored local credential file — never paste it into the
listing, chat, docs or CI logs. Mark "All functionality available" only if no
login is required; otherwise supply this account in App access.

## Still needed before submission

1. Play Console access for the release owner (no Google session on this machine).
2. Feature graphic (1024 × 500) and phone/tablet screenshots.
3. Owner approval of Data Safety, content rating and this listing copy.
4. Upload the signed `app-release.aab` after 1–3 are done.
