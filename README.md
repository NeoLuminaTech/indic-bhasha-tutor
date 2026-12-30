# Indic Bhasha Tutor

Internal Tamil learning build. The bundled lessons are drafts. Do not distribute to learners or submit to stores.

## Development

Use Node 22.14 or a newer supported Node 22 release, npm, JDK 17, Android SDK 37 and NDK matching Expo prebuild, or macOS with Xcode 26+ and CocoaPods. Set ANDROID_HOME and configure a simulator or USB device. Run from this directory.

```sh
npm ci
npm run check
npm run bundle
npm run android
npm run ios
```

The last two commands generate native projects and launch custom development builds. Use one at a time. Use npm start for an existing dev client. Native directories are generated and ignored. Keep configuration in app.json and Expo plugins. A development session needs Metro. Verify airplane mode with an embedded release bundle on a device.

## Implementation record

1. Core audit and initial CI implemented. The [audit and architecture](docs/architecture.md) explain why speech remains unavailable. Store requirements must be checked again at submission.
2. Partial UI foundation includes a Skia bird, five tabs, local profiles, starting activity, daily goals, light and dark palette and English or Tamil tab names. Explanations remain English. Tamil is the only bundled language.
3. The draft Tamil curriculum covers 247 letters. The 12 vowels, 18 consonants and aytham use word examples. The 216 compounds use consonant and vowel matching and assembly. Every lesson supports recognition, guided copying, blank writing, search and bookmarks. The last unfinished activity reopens from its start. Unsubmitted tiles and ink are transient.
4. Partial learning engine includes local dates, quiz time, streaks, scheduled reviews, cumulative badges and transactionally unique XP. Further stages depend on validating the Tamil experience.

See the [product requirements](docs/product.md) for the complete roadmap and inventory. [Operations and acceptance](docs/release.md) distinguish current capabilities from outstanding work. [CycloneDX SBOM](docs/sbom.json) covers npm dependencies on the build host.

## Native compatibility

The macOS postinstall script applies a local Swift 6.2 compatibility edit to ExpoModulesJSI 58.0.24. It isolates two property encoders and their temporary storage helper on JavaScriptActor. This resolves a compiler diagnostic in Xcode 26.2. Review the public actor annotations with each upstream update and remove the patch when supported upstream. The script stops on a different package version. No Core code is modified.

Run `node scripts/notices.mjs` after installation to refresh the [draft npm notices](docs/NOTICES.txt). The native license review remains open.

## Android release

See [Google Play deployment](docs/google-play.md) for upload key setup, signed AAB generation, validation, draft uploads and explicit production rollout. Run `npm run play -- --help` for commands.

## Google Play listing

[Store artwork, English and Tamil copy, screenshot order and publishing checklist](store/google-play/README.md)

[Privacy policy](https://nltsravi.github.io/indic-bhasha-tutor/privacy/) · Published from `store/google-play/public` using `git subtree push --prefix=store/google-play/public origin gh-pages` after committing changes.
