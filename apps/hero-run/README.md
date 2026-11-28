# Hero Run inside Smart Learn

Source imported from [sivabalan37-dev/hero-run-2](https://github.com/sivabalan37-dev/hero-run-2), preserving its Three.js adventure modules, campaign saves, unit tests, and implementation notes.

The Smart Learn integration adds a same-origin \`postMessage\` bridge in \`src/adventure/AdventureGame.js\`:

- \`SMARTLEARN_PAUSE_FOR_CHAT\` pauses only when the game is running.
- \`SMARTLEARN_RESUME_AFTER_CHAT\` resumes only when Smart Learn paused it for chat.

The campaign save key and save format are not changed. Opening and closing chat does not reset the current level or campaign.
