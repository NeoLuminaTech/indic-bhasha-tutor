# Google Play deployment

Run these commands from the repository root on macOS or Linux. The package is `com.indicbhasha.tutor`. The distribution version name comes from `expo.version` in app.json. Choose a new Android version code greater than every previously uploaded code for the application. The numbers below are examples.

**Release gate** — The current Tamil lessons are drafts. The [release checklist](release.md) still applies. A signed AAB alone does not establish content approval, privacy compliance, device compatibility or Play review. Keep this build internal until those reviews pass.

## One-time setup

1. Install Node 22.14+, a compatible JDK with jar, keytool and jarsigner, and Android SDK 37 with the Expo NDK. Set ANDROID_HOME and run `npm ci` including development dependencies.
2. Obtain the app's registered upload keystore and alias. For a brand new app only, follow [Android signing](https://developer.android.com/studio/publish/app-signing) to create an upload key, back it up securely and enroll in Play App Signing. Do not use a debug key or replace a registered key.
3. Create the app in Play Console, finish required setup and upload the first signed bundle manually if the app is new. Verify the package name and upload certificate. For subsequent releases, enable the [Google Play Developer API](https://developers.google.com/android-publisher/getting_started) and invite the service account to Play Console with release permissions for this app and the intended tracks. Configure testers before distributing an internal release.
4. Use Google Application Default Credentials. Prefer a federated service account on CI. For local use set GOOGLE_APPLICATION_CREDENTIALS to a trusted service account JSON file outside this repository. Use a secret manager or a password prompt for signing passwords. Never put these secrets in app.json, an Expo public variable, a command argument or a committed file.

## Build and verify locally

In a private Bash shell, for example:

```bash
export PLAY_KEYSTORE="$HOME/.keys/indic-upload.p12"
export PLAY_KEY_ALIAS="upload"
read -rsp 'Store password: ' PLAY_STORE_PASSWORD; echo
read -rsp 'Key password: ' PLAY_KEY_PASSWORD; echo
export PLAY_STORE_PASSWORD PLAY_KEY_PASSWORD
npm run play -- build --code 42
```

With a PKCS12 keystore the two passwords are typically identical. This command runs tests, regenerates the Android configuration, runs Gradle bundleRelease with the requested code, signs the AAB with jarsigner and verifies the signature against the selected keystore alias. The Expo plugin removes the template's release debug signing. Use the verified **build/play/com.indicbhasha.tutor-42.aab** and record its printed SHA-256. The file under android/app/build is unsigned. Existing signed outputs are protected from accidental replacement. Use a dedicated checkout and one build at a time.

## Upload or validate an existing file

```bash
export GOOGLE_APPLICATION_CREDENTIALS="$HOME/.keys/play-service-account.json"
npm run play -- validate --code 42
npm run play -- upload --code 42
```

Both commands need the keystore, alias and store password for verification. Validation uploads the bundle to a temporary [Play edit](https://developers.google.com/android-publisher/edits), checks the server's code and SHA-256, stages and validates the track, then discards the edit. It contacts Google and can invalidate an existing edit by the same account. Avoid concurrent uploads or Console edits. Upload commits an internal **draft** by default. Complete that draft in Play Console to distribute it. To build and commit an internal draft in one step instead, use `npm run play -- deploy --code 42`.

## Explicit rollout

The following commands are independent alternatives for **unused** version codes. To promote a bundle already uploaded to another track, select the existing artifact in Play Console. Do not upload the same version twice.

```bash
# Build and release to configured internal testers
npm run play -- deploy --code 43 --publish --confirm com.indicbhasha.tutor:internal:43

# Build and stage a production draft for later Console review
npm run play -- deploy --code 44 --track production --confirm com.indicbhasha.tutor:production:44

# Submit an already built, previously unuploaded bundle for full production rollout
npm run play -- upload --code 45 --track production --publish --confirm com.indicbhasha.tutor:production:45
```

The last command requests a completed release for all eligible production users, subject to Google review and managed publishing settings. Use the Console for staged percentages, release notes or other custom [track settings](https://developers.google.com/android-publisher/tracks). The script refuses a track with an existing draft, pending rollout or equal/newer version. It makes a best effort to discard failed edits. If commit times out, check Play Console before retrying. For recovery, halt an active staged rollout or publish a corrected build with a higher version code. Clear password variables when done.

```bash
unset PLAY_STORE_PASSWORD PLAY_KEY_PASSWORD
```
