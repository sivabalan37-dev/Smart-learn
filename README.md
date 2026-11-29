# Smart Learn

Smart Learn is the shared home for Hero Run, Kakarot Chat, and Nokia Snake.

## Apps

- **Hero Run** — imported Three.js campaign game under `apps/hero-run/`.
- **Kakarot Chat** — browser-first Firebase app under `apps/kakarot-chat/`.
- **Nokia Snake** — touch- and keyboard-controlled arcade game in `src/snake.js`.

## Run locally

Requires Node.js 22 or newer.

```sh
npm install
npm test
npm run build
npm run dev
```

## Android app

Smart Learn uses Capacitor 8 with Android application ID `com.smartlearn.app`.

Install Android Studio and an Android SDK, then run:

```sh
npm install
npm run android:add
npm run android:sync
npm run android:open
```

The GitHub Actions workflow builds a **debug APK** after the web tests and production build pass. Download the `smart-learn-android-debug` artifact from the successful workflow run. It also uploads the generated Android Studio project. The debug APK is for testing; it is not a signed production release.

## Kakarot Chat setup and Android limitation

Kakarot Chat uses the existing Firebase project `kakarot-chat`. Add the final Smart Learn HTTPS hostname to Firebase Authentication's authorized domains before web deployment. Keep Firestore and Storage rules deployed from `apps/kakarot-chat/firestore.rules` and `apps/kakarot-chat/storage.rules`.

The local passcode is an on-device UI gate, not encryption or a replacement for Firebase authentication and security rules.

**Important:** Firebase Google sign-in inside the Android WebView has not yet been validated. A native Google sign-in integration may be required before Android chat sign-in can be considered production-ready. Voice/video calling is also not implemented as a complete WebRTC feature in the imported chat source.

## Release checks still required

- Test the debug APK on physical Android devices.
- Validate Hero Run WebGL performance and gameplay.
- Validate Firebase authentication and chat flows on Android.
- Configure a protected Android signing key before creating a release APK/AAB.
- Complete release testing before distribution.
