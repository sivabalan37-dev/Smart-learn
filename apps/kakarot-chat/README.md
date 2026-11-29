# Kakarot Chat

Kakarot Chat is the Firebase messaging app embedded inside Smart Learn. The Android host application ID is `com.smartlearn.app`; Kakarot Chat uses the Firebase project `kakarot-chat`.

## Firebase web setup

In Firebase Console for project `kakarot-chat`:

1. Enable **Authentication → Google** and add every deployed web host under **Authorized domains**.
2. Create/enable the **Cloud Firestore** database.
3. Enable **Storage**.
4. Deploy the repository rules from the Smart Learn project root:
   ```sh
   npm install -g firebase-tools
   firebase login
   firebase use kakarot-chat
   firebase deploy --only firestore:rules,storage
   ```
5. For web push, configure a Web Push certificate (VAPID key) and verify the public VAPID key belongs to this same Firebase project.

The attachment feature stores files in Firebase Storage under `chat_uploads/{chatId}/{uid}/`. Files are limited to 15 MB. Storage access is restricted to authenticated members of that chat.

## Android native Google sign-in

Smart Learn uses `@capacitor-firebase/authentication` for native Google sign-in. The Firebase Android app must match the wrapper's actual application ID, **`com.smartlearn.app`**, not the old standalone Kakarot Chat package `com.kakarot.chat`.

In Firebase Console for project `kakarot-chat`:

1. Add an Android app with package name `com.smartlearn.app`.
2. Add the SHA-1 and SHA-256 fingerprints for the Smart Learn debug signing certificate. Add the production release certificate fingerprints separately when a release keystore is configured. For Google Play, also add the Play app-signing certificate fingerprints.
3. Enable **Authentication → Sign-in method → Google**.
4. Download the new `google-services.json` for package `com.smartlearn.app`.
5. In the **Smart-learn** GitHub repository, open **Settings → Secrets and variables → Actions** and add either:
   - `GOOGLE_SERVICES_JSON`: the complete JSON file contents; or
   - `GOOGLE_SERVICES_JSON_BASE64`: the complete file encoded as one Base64 string.

Do not paste the config into chat or commit it to the repository. The Android workflows validate the Firebase project ID, package name, and Android OAuth client before using the file. If neither secret is configured, the APK can still be built for UI testing, but native Google sign-in will not complete.

## Security and verification

- Never commit a Firebase service-account key, private key, keystore, or signing password.
- Firebase web configuration and Web Push VAPID keys are client-side identifiers; protect data with Firebase Security Rules and App Check.
- Test authentication, chat creation, messaging, read receipts, blocking, and attachments using two separate test accounts before production use.
- The optional `cloud_server.js` relay is separate from the Firebase chat path and must be deployed/configured independently if the app is extended to use it.
