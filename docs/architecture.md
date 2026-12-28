# Pre-implementation decisions
The workspace started empty. See [requirements](product.md) §§24,32,34 for the numbered screen inventory, eight-stage roadmap and acceptance gates. Start with Tamil. Block publication and expansion pending validation.

## Compatibility and integration audit
Pin https://github.com/nltsravi/olineri-core at aa945ce931f3244d13e3336abbde720712bf2b96 for audit only. Apache 2.0 root license. ta/te/hi/sa resources include phoneme inventories, feedback and cases. No independent provenance established for redistribution. Documentation describes MIT checkpoints but supplies neither weights nor verifiable model license. No Kannada or Malayalam assets. No TTS.

| Component | Evidence | Decision |
|---|---|---|
| C++17 | CMake BUILD_TESTS=ON, AppleClang 17, Debug 7/7, Release 5/7 with test_crypto and test_manifest segfaults | Require upstream fixes and assertion-independent tests |
| Runtime | core/src/runtime.cpp creates MockEngine and sets expected sequence. Only backends/mock exists despite architecture, matrix and readiness claims | Never link this revision in app |
| Android | NDK 27.1 arm64 API 24 JNI build succeeded. Gradle compile 34, Java 17, Kotlin createSession and assess FloatArray | Device integration unverified |
| Swift | SwiftPM iOS 13 minimum, createSession and assess Float samples, includes mock | Block |
| RN | PronunciationSDK.initialize, languages.install, assessPronunciation, release. Native bridges export initializeRuntime, installPackage, assessPronunciation, shutdownRuntime but lack TS list/uninstall/capability methods | Require explicit registration and contract tests |
| Expo | npm stable template 58.1.5, RN 0.88.2, React 19.3.0 | Resolve native peers via expo install and lock |
| Stores | [Play](https://developer.android.com/google/play/requirements/target-sdk) target 36+, [Apple](https://developer.apple.com/news/upcoming-requirements/) Xcode and iOS SDK 26+ | Inspect final binaries before signing |

Keep Core manifest.json, manifest.sig, SHA256 artifacts and Ed25519 trust roots separate from lesson data. Require real model/backend, signed fixtures, aligned UTF8 spans converted to complete authored clusters and 16 kHz mono capture converted to native float input before enabling. Test silence, clipping, noise and low confidence separately. Measure false accepts/rejects per dialect and consented age cohort with educator labels. No recording or scoring until gates pass.

## ADR 1 • Local first
Single Expo root simplifies native autolinking. Bundle reviewed packs eventually. No external downloads until bounded size, signature, compatibility, safe paths and atomic rollback are tested. Draft data stays internal. Use authored orthographic tiles to avoid platform segmentation drift.
```mermaid
flowchart LR
 app[app / Router] --> src[src / features]
 src --> domain[learning engine]
 src --> store[SQLite repository]
 domain --> packs[language-packs / schema]
 src --> adapter[isolated speech adapter]
```
## ADR 2 • Append attempts and derive progress
Profile UUID, locale, pack version, exercise ID and skill scope progress. UTC epoch for revision and local date for activity. Transactionally insert unique attempt and first mastery reward. Derive summaries to avoid drift. Keep curriculum immutable outside SQLite for bundled release. See product §20 for expanded entity plan.
```mermaid
erDiagram
 learner_profiles ||--o{ exercise_attempts : makes
 exercise_attempts ||--o| reward_events : earns
 learner_profiles ||--o{ bookmarks : saves
```
## Risks and acceptance
Critical false feedback and unlicensed material block release. High risks include interrupted writes, shared device disclosure and script corruption. Test rollback, retries, profile isolation, Unicode reconstruction and cold offline resume. Require device screen reader, text scaling and airplane mode runs before expanding Tamil. Each milestone requires both exports, native builds and applicable tests.
SwiftPM host verification failed because Package.swift references missing Tests/OlineriSDKTests.
