# Smart Learn Android APK

- Application ID: `com.smartlearn.app`
- Display name: `Smart Learn`
- Packaging: Capacitor 7 with the Vite multi-page production build
- Android Google sign-in: `@capacitor-firebase/authentication` 7.5.0

## Build locally

Use Node.js 20.19+ and Java 21 with Android SDK installed.

```sh
npm install
npm run build
npm run android:add
node scripts/configure-android-firebase.mjs
npx cap sync android
cd android
./gradlew assembleDebug
```

The generated Android project is created by Capacitor. Commit the `android/` directory only if you want to maintain the native Gradle project directly in Android Studio.

## Firebase native Google sign-in

Create an Android app in Firebase project `kakarot-chat` using package name **`com.smartlearn.app`**. Register the relevant SHA-1/SHA-256 fingerprints and enable Google sign-in. Add the generated `google-services.json` to the Smart Learn GitHub Actions secrets as `GOOGLE_SERVICES_JSON`, or its Base64 form as `GOOGLE_SERVICES_JSON_BASE64`.

The Android build validates the project ID, Android package name and Android OAuth client before installing the file into the generated Android project. The JSON file is never committed. Without this secret, the APK can still be built for UI testing, but native Google sign-in will not complete.

## Signed release APK

The release workflow can build an unsigned APK without signing secrets, but an unsigned APK is not a final distributable release. To create a signed release APK, add these repository Actions secrets:

- `ANDROID_KEYSTORE_BASE64`: Base64-encoded release keystore
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Never commit the keystore or passwords. Keep the same keystore securely backed up for future app updates. Download `Smart-Learn-release.apk` only after the workflow reports successful signature verification.

## Release validation still required

- Confirm Firebase Google sign-in using the actual debug and release signing fingerprints.
- Verify chat overlay, Snake touch controls, Hero Run WebGL, app back navigation, offline/error states, and lifecycle on physical Android devices.
- Confirm the final launcher icon/splash assets and distribution requirements before publishing.

The workflows create the Android project during CI; they do not commit generated native Gradle files to the repository.
