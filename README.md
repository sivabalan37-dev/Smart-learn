# Smart Learn

Smart Learn is the shared home for the existing Kakarot Chat and Hero Run projects, plus a Nokia-style Snake game.

## Apps in this foundation

- **Hero Run** — imported from [sivabalan37-dev/hero-run-2](https://github.com/sivabalan37-dev/hero-run-2). The Three.js campaign code, tests, and documentation are kept under \`apps/hero-run/\`.
- **Kakarot Chat** — imported from [sivabalan37-dev/kakarot-chat-](https://github.com/sivabalan37-dev/kakarot-chat-). The browser-first Firebase app and its rules are kept under \`apps/kakarot-chat/\`.
- **Nokia Snake** — a new local arcade game in \`src/snake.js\`.

The Smart Learn shell provides navigation between the apps. When Kakarot Chat opens over Hero Run or Snake, the active game pauses. On close, a game resumes only if it was running immediately before chat opened. Hero Run campaign progress continues to use the existing game save key and format.

## Run locally

Requires Node.js 20.19+ or 22.12+.

\`\`\`sh
npm install
npm test
npm run build
npm run dev
\`\`\`

## Kakarot Chat setup

Kakarot Chat continues to use the existing Firebase project \`kakarot-chat\`. Before deploying Smart Learn, add the final Smart Learn HTTPS hostname to Firebase Authentication's authorized domains. Keep the existing Firestore and Storage rules deployed from \`apps/kakarot-chat/firestore.rules\` and \`apps/kakarot-chat/storage.rules\`.

The passcode screen is a local UI access gate. It uses a random salt and PBKDF2-SHA256 hash stored in localStorage; the passcode itself is not stored. Firebase Google sign-in and Firebase Security Rules remain the actual account/data security boundary. The passcode does not encrypt Firebase messages or replace account authentication.

## Features that still need separate implementation

- Kakarot Chat's source currently has text messaging, attachments, presence, blocking/reporting, and push setup. It does **not** contain a complete WebRTC voice/video calling flow or signaling service, so calling is not advertised as working in this foundation.
- Capacitor/Android packaging, native Google sign-in configuration for the Smart Learn application ID, and signed APK release are not included yet.
- Real phone testing, WebGL performance checks, browser testing of Firebase Google sign-in inside the overlay, and deployment validation are still required.

## Source notes

The original project licenses and source notes are retained with the imported app directories. The imported Hero Run status documents describe automated checks, but they also mark real-device playtesting and Android packaging as outstanding. A fresh Smart Learn CI run is required before treating this combined repository as validated.
