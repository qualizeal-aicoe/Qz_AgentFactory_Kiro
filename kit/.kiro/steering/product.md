---
inclusion: always
---
# Product: <APP_NAME> mobile automation

> Fill this file in on day one. Every agent reads it. Replace each `<...>` and delete this note.

<APP_NAME> is <one sentence: what the app does and for whom>. This repository holds its end-to-end mobile tests, in `mobile/`.

| Property | Value |
|---|---|
| Android package | `<com.example.app>` (main activity `<com.example.app.MainActivity>`) |
| iOS bundle ID | `<com.example.app>` (min iOS `<16>`) |
| Android build | `mobile/apps/<App>.apk` (or `ANDROID_APP_PATH`) |
| iOS build | simulator `.app` (`mobile/apps/<App>-sim.app`). A device `.ipa` cannot run on a simulator. |
| App technology | `<native / React Native / Flutter / hybrid with web views>` |
| Sign-in | `<e.g. email and password, or an identity provider in a web view>` |

Builds are gitignored. Never commit binaries.

## Features under test
- **<Feature>:** <screens, the main path, what the user sees at the end>.

## Test accounts and data
- Account credentials come only from environment variables (see `credentials-and-secrets.md`).
- Inputs and expected UI text live in `mobile/src/data/TestData.ts`. Feature files refer to data by id.

## Current scope
<Which features have Cucumber features today, and which screens have page objects but no feature yet.>
