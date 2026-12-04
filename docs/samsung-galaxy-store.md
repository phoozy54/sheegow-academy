# Samsung Galaxy Store — submission pack

Everything needed to publish **Sheegow Academy 1.0.1** (Android) on the Samsung
Galaxy Store, and the order to paste it into the Seller Portal.

The Galaxy Store account is free. Only the seller (the academy) can create and
submit the app; the files below are ready to upload.

---

## 1. Files

| Field | File |
|---|---|
| APK | `public/download/sheegow-academy-1.0.1.apk` (1.09 MB, versionCode 2, versionName 1.0.1) |
| App icon | `store-assets/samsung/icon-512.png` (512×512) |
| Feature graphic | `store-assets/samsung/feature-graphic-1024x500.png` |
| Screenshot 1 | `store-assets/samsung/screenshot-1-home-1080x1920.png` |
| Screenshot 2 | `store-assets/samsung/screenshot-2-courses-1080x1920.png` |

The APK is signed with the release key (`CN=Sheegow Academy`,
SHA-256 `01:F7:A2:9E:15:D5:C2:AF:F3:7A:B3:F6:D5:92:E2:65:16:46:4F:20:5D:2F:D4:40:C7:31:C7:23:3F:7E:32:12`)
and contains no native libraries, so 32/64-bit requirements are met.

---

## 2. Store listing copy

### Title (max 50)
`Sheegow Academy`

### Short description (max 80)
`Live English classes with real teachers. Join, speak and improve.`

### Full description
```
Sheegow Academy teaches English through LIVE classes, not recorded videos.

Speak with a real teacher from your first lesson. Small, conversation-first
classes help you speak clearly at work, in exams and in everyday life.

WHAT YOU GET
• Live video classes with camera, microphone, chat and hand-raise
• Courses for Beginner, Intermediate, Advanced, IELTS and Kids
• Course materials, announcements and grades in one place
• Verified certificates when you finish
• Soomaali, English and العربية

The app is for students who already have a Sheegow Academy account: sign in
with the same email and your courses appear immediately. Enrolment and payment
are handled on sheegowacademy.com.

Live classes need a camera and microphone; students without them can join as
viewers and use chat.
```

### Categories / tags
- Category: Education
- Tags: English, language learning, live classes, IELTS

### Contact and policy
| Field | Value |
|---|---|
| Website | https://www.sheegowacademy.com |
| Support email | info@sheegowacademy.com |
| Privacy policy | https://www.sheegowacademy.com/privacy |
| Terms | https://www.sheegowacademy.com/terms |
| Account deletion | https://www.sheegowacademy.com/delete-account |

### Content rating answers
- Violence, sex, drugs, gambling, horror: **no**
- User-generated content: **yes** (class chat) — moderated inside the class
- Shares location: **no**
- Purchases digital content inside the app: **no** (consumption-only)

---

## 3. Submission steps

1. Sign in at **seller.samsungapps.com** (free Samsung account, 2FA).
2. **Add New Application** → Android → upload
   `public/download/sheegow-academy-1.0.1.apk`.
3. Fill the listing with the copy above; upload icon, feature graphic and both
   screenshots.
4. Content rating: answer as listed above.
5. Distribution: select **All countries** (or Somaliland/Somalia + diaspora
   markets first).
6. Submit for review. Samsung review typically takes 1–3 business days.

---

## 4. Notes

- Sideloaded and third-party installs show a Play Protect prompt once; the app
  is not affected.
- Updates are manual until the Google Play listing is live: bump `versionCode`
  in `android/app/build.gradle`, rebuild the signed bundle, replace the APK in
  `public/download/`, update `/download`, and upload the new APK to each store.
- Never commit `android/keystore.properties` or the `.jks` file; losing the
  upload key means you cannot update the app on any store.
