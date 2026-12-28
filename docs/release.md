# Internal release 0.1.0

## Authoring and learning rules

The executable draft specification is in language-packs/tamil.ts. Use an exact locale, script, positive integer version, reviewed=false and unique vowel glyphs. Add example, illustration, transliteration, English gloss and manually segmented spelling tiles. NFC concatenation must reconstruct each word. Never infer tiles from UTF-16 positions. Run npm test and check combining signs manually with a native educator. The checks only reject some invalid boundaries. They do not certify language correctness. Version changes isolate existing history. Plan a stable-ID mapping before content upgrades.

The app includes the pack inside its binary. There is no dynamic pack installer. Before accepting external data require license and reviewer evidence, minimum engine version, per-asset length and hash, trusted manifest signatures, bounded staging, interruption tests and rollback to a previously valid installation. Never import scripts or extract attacker-selected paths. Keep progress independent of removal.

A lesson requires two consecutive correct recognitions and a correct answer in both remaining skills. Mistakes reset only the affected skill. Intervals after zero through five successes are one minute, one hour, one day, three days, one week and thirty days. Prioritize due items by historical errors and then earliest deadline. XP is awarded on the first correct answer per profile, pack, item and skill. Spelling earns 20 and the other quizzes 10 each. Quiz time caps each answer at five minutes and can include idle time. These defaults require learning research validation.

Writing captures local coordinates as Skia paths with undo and redo stacks. The guide is a platform glyph. No stroke order or recognition is inferred. Future matching requires signed, approved alternative paths, equal arc-length resampling, translation and uniform scale normalization, then separate coverage, direction, placement and path-distance measures against held-out examples. Keep free writing ungraded.

## Design and accessibility

src/ui.tsx defines the palette, text, cards, bird and actions. Light ink #162344 on #f3f5fe, dark ink #f5f7ff on #10162a. Primary actions use white on #4338ca. Cards use 24 point corners, actions at least 52 points. Preserve native text scaling. Check VoiceOver and TalkBack, wrapping at 200%, tablet and narrow landscape, reduced motion, canvas alternatives, Tamil glyph shaping and touch sizes including the drawing controls before release.

## Privacy draft and threat model

Indic Bhasha Tutor stores profile nicknames, choices, exercise results, times, bookmarks and rewards in the app database. Anyone with access to the unlocked app can view profiles. Deleting a profile removes its rows. Shared exports and operating system backups can remain. The Share action sends data to a destination you choose. We do not request microphone access or store handwriting. There are no accounts, ad services or cloud progress uploads in this build.

Treat this as a draft pending review of native dependencies, backups and device traffic. Avoid real child identifiers during testing. Separate profiles do not authenticate users. SQLite is not independently encrypted. Threats include unwanted sharing, lost devices, modified resources, dependency compromise and replayed reward events. Review parental gates for deletion and sharing, age and consent rules by jurisdiction, retention, privacy contacts and store disclosures with counsel. Verify merged permissions, iOS privacy manifests, Google Data Safety and App Privacy answers against release artifacts. Keep signing secrets in protected CI environments. No credentials are required for offline lessons.

## Verification and deployment

- [x] Domain and SQLite checks run through npm run check. Node SQLite exercises migrations and transaction rollback with the same SQL as the app.
- [ ] Confirm native app build and launch on both platforms. CI produces internal Android artifacts and an unsigned iOS build. The CI AAB is unsigned. Follow [Google Play deployment](google-play.md) for upload signing and publishing.
- [ ] Test fresh guest, profile switch, goals, every Tamil example, mistaken answers, retry, 480 maximum XP, app kill during a quiz, restart, bookmarks, export and deletion in airplane mode. Verify another profile remains unchanged.
- [ ] Require licensed reference recordings, native speaker review, approved writing data and a validated production Core integration. See architecture.md. Keep multilingual expansion gated.
- [ ] Resolve moderate npm audit results affecting minimatch via @expo/fingerprint and expo. Review transitive notices, licenses and platform dependencies. Generate final notices and SBOM from locked distribution builds.
- [ ] Verify accessibility, consent, privacy and security with independent reviewers. No store release before these checks pass.
- [ ] Measure p95 cold launch under 3 s, lesson open under 300 ms, navigation under 150 ms, frame time under 16.7 ms, peak memory under 300 MB and battery under 5% per 30 minutes on entry, midrange and flagship devices. Future targets are recording start under 250 ms, model load under 2 s, inference under 1 s for a short word and each language under 100 MB. These are goals only.
- [ ] Replace draft content and internal branding, configure production signing and increment build numbers. Upload signed AAB to internal testing and signed Xcode archive to TestFlight after approval. Smoke test upgrade and rollback against copied test profiles. Halt rollout on data loss or feedback errors. Rebuild last stable code with a higher build number and compatible schema reader. Never downgrade or erase a learner database.

Missing work includes full localization, placement tests, signed updates, independent additional languages, consonants and combinations, sentence and conversation units, audio, advanced games, real-time writing feedback, high contrast settings, full analytics, end-to-end device automation, lint, signed release pipelines and store preparation. The optional backend is deferred.

## Device smoke flow

On a disposable simulator with an embedded English build, enable airplane mode and run `maestro test .maestro/tamil.yaml`. This clears app state. Confirm the two quiz results and XP survive process death. The flow is authored but has not run here. It does not test speech, handwriting or device accessibility.

## Platform checks

The generated Expo project targets Android API 36 with compile SDK 37. Its Podfile defaults to iOS 16.4. The initial debug manifest excluded camera and audio capture. Recheck generated manifests after the additional storage and biometric permission exclusions and before signing. Development client permissions differ from distribution builds.

## Local verification log

- Nine app tests passed with Node 22.14.0, including two SQLite migrations, idempotent rewards, rollback, scheduling, local date handling, ink replay, speech unavailability and content checks. Strict type checking and Prettier passed.
- Android and iOS Hermes bundle exports passed. Android debug assembly passed twice. Android build tools 37 aapt verified no camera, microphone, storage or biometric permissions in the updated APK. Development network and overlay permissions remain. This APK expects Metro.
- CocoaPods installed 120 pods. The first Xcode build failed on a Swift isolation error. The version-specific postinstall compatibility edit allowed the ExpoModulesJSI xcframework to build.
- The unsigned iOS Simulator Debug build succeeded in Xcode 26.2. On iPhone 16 Pro simulator iOS 18.6, the app rendered its welcome screen and mascot behind the first-run development menu. Offline Metro warned that manifest asset resolution timed out. No device exercise flow was verified. The generated Info.plist includes a Face ID usage description from SecureStore even though this version does not request biometrics. Remove unused native declarations before distribution.
