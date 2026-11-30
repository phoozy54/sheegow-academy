# Sheegow Academy — Android release guide

This app is a **branded Capacitor shell** around the production website. The WebView
loads only `https://www.sheegowacademy.com`; every other origin is opened in the OS
browser. Native code owns the camera/microphone permission bridge, Android back
gesture, network banners, status bar, cookie persistence and branded launcher /
splash assets. That is materially more than a bare WebView wrapper, but the final
"minimum functionality" decision belongs to Google Play.

## 1. Current repository state

- `capacitor.config.ts`: app id `com.sheegowacademy.app`, name `Sheegow Academy`,
  remote `server.url`, `cleartext: false`, one allowed navigation origin.
- `android/`: generated Capacitor 8 native project, `compileSdk`/`targetSdk` 36.
- `AndroidManifest.xml`: INTERNET, ACCESS_NETWORK_STATE, CAMERA, RECORD_AUDIO,
  MODIFY_AUDIO_SETTINGS, POST_NOTIFICATIONS; camera/mic hardware optional.
- `MainActivity.java`: hardened `onPermissionRequest` + `CookieManager` flush.
- Web layer: `useCapacitorPlatform`, `NativeShell`, native-only cookie-banner hide.
- No push plugin is configured. `POST_NOTIFICATIONS` is declared but no provider
  is wired, so no push-specific Data Safety claim is made here.

> The web build is verified from this repo. Capacitor 8 needs **JDK 21** (its
> Java sources use `--release 21`; JDK 17 fails with `invalid source release: 21`)
> and Android SDK Platform 36. A signed AAB still requires a local upload keystore (§4).

## 2. One-time workstation setup

Install JDK 21 and Android SDK command-line tools. With the current Android CLI,
install the exact packages Gradle needs:

```powershell
android --no-metrics sdk install platforms/android-36 build-tools/36.0.0 platform-tools
```

`--licenses` is no longer required by the current CLI. Older `sdkmanager` installs
can still use `sdkmanager "platforms;android-36" "build-tools;36.0.0"`.

For a single terminal session, point Gradle at the installed tools (this machine
uses Temurin JDK 21):

```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\cmdline-tools\latest\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"
```

Use your real JDK path if installed elsewhere.

## 3. Sync and build a debug APK

```powershell
bun install
bun run icons:android
bun run cap:sync
.\android\gradlew.bat -p android assembleDebug
```

APK output:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Install on a connected device:

```powershell
.\android\gradlew.bat -p android installDebug
```

## 4. Build a signed release AAB

### 4.1 Create an upload key once

Keep the keystore local and never paste its passwords into chat, docs or CI logs.
The machine's upload key is `android/app/upload-keystore.jks` with alias `sheegow`;
`*.jks` is gitignored, so it never leaves this workstation.

```powershell
$jdk = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
& "$jdk\bin\keytool.exe" -genkeypair -v -storetype JKS `
  -keystore "android\app\upload-keystore.jks" `
  -alias sheegow -keyalg RSA -keysize 2048 -validity 10000 `
  -dname "CN=Sheegow Academy, O=Sheegow Academy, L=Hargeisa, ST=Somaliland, C=SO"
```

### 4.2 Wire local signing

Create `android/keystore.properties` (gitignored) with a path relative to the
`android/` directory:

```text
storeFile=app/upload-keystore.jks
storePassword=<local value>
keyAlias=sheegow
keyPassword=<local value>
```

Both `keystore.properties` and `*.jks` are gitignored. Back up the keystore and
its passwords offline — losing them means you cannot sign future updates with
the same upload key.

### 4.3 Build

```powershell
bun run cap:sync
.\android\gradlew.bat -p android clean bundleRelease
```

AAB output:

```text
android/app/build/outputs/bundle/release/app-release.aab
```

Upload that AAB to the Play Console. Enrol in **App signing by Google Play**
before the first upload if you want Google to hold the app-signing key and keep
this file as the upload key.

## 5. Pre-submission checks

```powershell
bun run typecheck
bun run build
.\android\gradlew.bat -p android lintRelease
```

Manual device checks (all must pass):

1. Sign in, background the app, return — session is still present.
2. Open a live class and grant camera/microphone — preview appears.
3. Deny camera/microphone — the lesson still loads as a viewer.
4. Press Android back on a nested page — returns to the previous page.
5. Press Android back on the home page — exits the app cleanly.
6. Toggle Wi-Fi off — offline banner appears; back on — banner clears.
7. Tap an external link — it opens in Chrome, not inside the app WebView.
8. Rotate the device — no clipped header or bottom controls.

## 6. Play Console readiness checklist

| Item | What to provide / confirm |
|---|---|
| Target API | Declare API 36. Play requires API 36+ for new apps and updates from 31 Aug 2026. |
| Privacy Policy | Public URL, linked from `/privacy` and in the Play listing. |
| Data Safety | Verify and declare auth details, session cookies, chat content, uploads and transient camera/mic use against the live data flows. Do not claim "no data collected" without an audit. |
| Account deletion | In-app path is implemented in Profile → Danger zone (typed `DELETE` confirmation) with the public URL `/delete-account`; both are linked from `/privacy` and the footer. Deployed to production on 30 Nov 2026 (commit `73d8f2c`) and verified live. |
| Reviewer test account | Use `play.reviewer@sheegowacademy.com` (role `student`, login verified 30 Nov 2026). Supply its password from the gitignored local credential file in App access. |
| App access | Mark as "All functionality available" only if no credentials are required; otherwise supply the test account. |
| Permissions | Explain CAMERA, RECORD_AUDIO and MODIFY_AUDIO_SETTINGS as live-class features; ACCESS_NETWORK_STATE for offline/weak-network UX. |
| Content rating | Complete the questionnaire, including user-generated chat content. |
| Store listing | Short description, full description, 512 px icon, feature graphic, phone/tablet screenshots. The generated adaptive icon and branded splash are already in the repo. |
| Release | Upload `app-release.aab`, complete the rollout checklist and choose the rollout track. |

### 6.1 Verified data flows (audit, 30 Nov 2026)

- **Collected:** name, email address, phone/WhatsApp number, class level,
  schedule and teacher feedback — `src/app/privacy/page.tsx`.
- **Auth/session:** httpOnly JWT cookies; a consent choice stored locally on
  the device; a short-lived (5-minute) Socket.io chat/WebRTC token issued by
  `src/lib/auth.ts`.
- **User-generated content:** live chat messages and transient camera/mic
  access during a lesson; course assets uploaded through a short-lived
  Cloudinary signature (`src/app/api/uploads/sign/route.ts`).
- **Analytics:** allow-listed conversion events go to structured logs only,
  gated by the signed consent cookie; no IP, user agent or advertising/
  tracking cookies (`src/app/api/analytics/route.ts`).
- **Providers:** Vercel request logs, Cloudinary image delivery and the chat
  service, as disclosed on `/privacy`.
- **Backup:** `android:allowBackup="false"` plus explicit exclusion rules
  (`res/xml/data_extraction_rules.xml` for Android 12+ and `res/xml/backup_rules.xml`
  for older devices) keep app data, including WebView session cookies, out of
  cloud backup, device transfer and restores.

Declare these flows truthfully in Data Safety. "No data collected" would be
inaccurate. The public Privacy Policy is live at
`https://www.sheegowacademy.com/privacy`. Verified 30 Nov 2026: `/delete-account`,
`/privacy` and `/` score 100/100/100 in Lighthouse with no console errors.

### 6.2 Submission status (updated 30 Nov 2026)

- **Account deletion — done:** `DELETE /api/users/me` lets a signed-in non-admin
  user remove their own account with a typed `DELETE` confirmation; Prisma
  cascades their learning data and auth cookies are cleared. The public URL
  `https://www.sheegowacademy.com/delete-account` is live and browser-verified
  in EN/SO/AR with no console errors. Deployed via `73d8f2c`.
- **Reviewer account — done:** `play.reviewer@sheegowacademy.com`, role
  `student`, random strong password stored in the gitignored
  `.play-reviewer-credentials.txt`; login returned `200 role=student`. No
  admin or super-admin account was created or used.
- **Play Console access — blocked:** `https://play.google.com/console/`
  redirects to a public Google business page; no Google session or credentials
  are configured on this workstation. The release owner must grant access
  before the AAB can be uploaded and Data Safety / App access can be submitted.
- **Store listing — needs assets:** short/full description, 512 px icon,
  feature graphic and device screenshots are not yet confirmed.

The signed AAB is built locally at
`android/app/build/outputs/bundle/release/app-release.aab` (signer
`CN=Sheegow Academy`, SHA256
`01:F7:A2:9E:15:D5:C2:AF:F3:7A:B3:F6:D5:92:E2:65:16:46:4F:20:5D:2F:D4:40:C7:31:C7:23:3F:7E:32:12`).
No Play Console upload has been attempted. Upload only after the release owner
has granted access, supplied the store assets and approved the declarations.
