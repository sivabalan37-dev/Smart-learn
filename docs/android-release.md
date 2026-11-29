# Smart Learn Android release APK

- Application ID: `com.smartlearn.app`
- Display name: `Smart Learn`
- Packaging: Capacitor 7 with the existing Vite production build
- Build type: Gradle `assembleRelease` only; this workflow does not build or upload a debug APK

## Build locally

Use Node.js 20.19+ and Java 21 with Android SDK installed.

```sh
npm install
npm run android:add
npm run android:sync
cd android
./gradlew assembleRelease
```

The initial generated Android project is created by Capacitor. Commit the `android/` directory after generation if you want to open and maintain the native project directly in Android Studio.

## Signed release APK in GitHub Actions

The workflow can build an unsigned release APK without signing secrets, but an unsigned APK is not the final distributable release. To produce a signed APK, create and safely back up a release keystore, then add these repository Actions secrets:

- `ANDROID_KEYSTORE_BASE64`: Base64-encoded keystore file
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Never commit the keystore, passwords, or signing files. Keep the same keystore for future updates; losing it can prevent updating installations signed with it. Download the `Smart-Learn-release.apk` artifact only after the workflow reports successful APK signature verification.

## Release validation still required

- Configure Firebase Authentication authorized domains and validate Google sign-in in the Android WebView.
- Verify chat overlay, Snake touch controls, Hero Run WebGL, back navigation, offline/error states, and app lifecycle on physical Android devices.
- Confirm the final app icon/splash assets and Play distribution requirements before publishing.

The CI workflow creates the Android project during the build; it does not commit generated native Gradle files to the repository.
