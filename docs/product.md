# Project: Indic Bhasha Tutor — Indian Language Learning Platform

## 1. Role and responsibilities

Act as a principal software architect, senior React Native engineer, UI/UX designer, computational linguist, mobile security engineer, educational game designer and quality assurance lead.

Design and implement a production-ready, scalable, offline-first, cross-platform mobile application for learning Indian languages.

The application must run natively on Android and iOS using a shared React Native TypeScript codebase.

Do not build merely a prototype, wireframe or demonstration. Implement functional, maintainable, tested features with a clear release-readiness checklist.

## 2. Product vision

Create an engaging and intuitive language learning platform that teaches users to:

- Recognize letters.
- Understand letter sounds.
- Listen to correct pronunciations.
- Speak and pronounce letters.
- Identify syllables.
- Read and spell words.
- Write letters using a finger or stylus.
- Form words using letters and syllables.
- Understand word meanings.
- Pronounce words and sentences.
- Read complete sentences.
- Develop basic conversational skills.

Gamify the entire learning journey while maintaining educational accuracy.

The app must be suitable for children, school students, adults, heritage-language learners and complete beginners.

Core product principles:

- Extremely simple navigation.
- Offline-first operation.
- Privacy by design.
- No mandatory account creation.
- Graphics-rich learning activities.
- Short, interactive lessons.
- Positive and encouraging feedback.
- Independent learning progress per language.
- Modular and extensible architecture.

## 3. Mandatory Olineri Core integration

Use the following repository as the primary pronunciation assessment engine:

https://github.com/nltsravi/olineri-core

Before writing application code:

1. Clone and inspect the repository.
2. Read the README, architecture documents, API reference, integration guides, feature matrix, known limitations and release-readiness report.
3. Inspect the available React Native bindings.
4. Inspect Android JNI and Kotlin integration.
5. Inspect iOS Swift integration.
6. Identify the actual exported APIs and native dependencies.
7. Inspect supported languages and language package formats.
8. Verify the availability of production acoustic models and inference backends.
9. Build and execute the SDK test suite.
10. Create a compatibility and capability report.
11. Pin an audited SDK commit or release.
12. Review SDK, acoustic model and language-resource licenses.

Create an isolated native integration layer so the mobile application is not tightly coupled to internal SDK implementations.

Never invent SDK APIs.

Where functionality is missing, document the limitation and implement a clearly defined extension or adapter.

Do not use mock assessment results in production builds.

Never substitute speech-to-text equality for actual phonetic pronunciation assessment.

If a production inference backend is unavailable, mark speech assessment as unavailable until the real backend is integrated and validated.

## 4. Supported languages

### Phase 1

| Language | Locale | Script |
|---|---|---|
| Tamil | ta-IN | Tamil |
| Telugu | te-IN | Telugu |
| Sanskrit | sa-IN | Devanagari |
| Hindi | hi-IN | Devanagari |

### Phase 2

| Language | Locale | Script |
|---|---|---|
| Malayalam | ml-IN | Malayalam |
| Kannada | kn-IN | Kannada |

### Future expansion

- Marathi
- Gujarati
- Bengali
- Odia
- Punjabi
- Assamese
- Sanskrit using additional traditional scripts where linguistically appropriate.

Do not hardcode language-specific rules within UI components.

Use a language registry and independently versioned learning packages.

Malayalam and Kannada pronunciation assessment must only become available after their acoustic models, phoneme inventories, G2P rules and evaluation tests have been implemented and verified.

Reading and writing modules may be available independently of pronunciation assessment.

## 5. Technology architecture

Use:

- React Native with TypeScript strict mode.
- Expo with custom development builds and native modules.
- Expo Router.
- React Native Skia.
- React Native Gesture Handler.
- React Native Reanimated.
- Lottie for appropriate lightweight animations.
- SQLite for persistent local learning data.
- Zustand for application state.
- Zod for runtime schema validation.
- i18next for UI localization.
- Native secure storage.
- Native audio recording and playback components compatible with Olineri Core.

Select the latest stable, mutually compatible dependencies at implementation time.

Verify Android target SDK and iOS deployment requirements against current store policies.

Do not assume that Expo Go can execute the Olineri native SDK.

Create the appropriate Expo config plugins or native development build configuration.

### Architectural layers

Implement a feature-based clean architecture:

- Presentation layer.
- Application use-case layer.
- Domain layer.
- Infrastructure layer.
- Persistence layer.
- Native SDK integration layer.
- Content and language package layer.

Use dependency injection and clearly defined interfaces.

The core learning engine must remain independent of the UI framework.

## 6. Suggested project structure

```text
indic-bhasha-tutor/
├── apps/
│   └── mobile/
│       ├── app/
│       ├── assets/
│       └── src/
│           ├── components/
│           ├── features/
│           │   ├── onboarding/
│           │   ├── home/
│           │   ├── languages/
│           │   ├── alphabet/
│           │   ├── vocabulary/
│           │   ├── sentences/
│           │   ├── pronunciation/
│           │   ├── handwriting/
│           │   ├── spelling/
│           │   ├── games/
│           │   ├── assessments/
│           │   ├── gamification/
│           │   ├── progress/
│           │   └── settings/
│           ├── navigation/
│           ├── services/
│           ├── database/
│           ├── hooks/
│           ├── stores/
│           ├── theme/
│           └── localization/
├── packages/
│   ├── olineri-adapter/
│   ├── learning-engine/
│   ├── handwriting-engine/
│   ├── gamification-engine/
│   ├── content-schemas/
│   └── shared-types/
├── language-packs/
├── tools/
│   └── content-validator/
├── tests/
├── docs/
├── scripts/
└── .github/workflows/
```

Maintain Olineri Core as a separately versioned dependency rather than copying its implementation throughout the application.

## 7. Onboarding experience

Create a short onboarding process.

### Screen 1: Welcome

- Original animated brand mascot.
- Application branding.
- Get Started button.
- Continue as Guest.

### Screen 2: Preferred interface language

Allow users to choose the language used for navigation and explanations.

### Screen 3: Learning language

Display attractive cards containing:

- Language name in its native script.
- English language name.
- Representative letter.
- Package download status.
- Supported learning activities.

Allow multiple learning languages.

### Screen 4: Learning level

- Complete beginner.
- I know some letters.
- I can read simple words.
- I can read sentences.
- I want to improve pronunciation.

Offer an optional placement assessment.

### Screen 5: Learning goal

- Five minutes per day.
- Ten minutes per day.
- Fifteen minutes per day.
- Custom goal.

### Screen 6: Language package installation

Display:

- Download size.
- Available storage.
- Progress indicator.
- Pause, resume and retry options.
- Offline availability.

Request microphone permission only when the user first starts a speaking exercise.

## 8. Main navigation

Use a simple five-tab bottom navigation.

1. **Home** — personalized learning dashboard.
2. **Learn** — structured language curriculum.
3. **Practice** — pronunciation, writing and revision.
4. **Games** — educational challenges.
5. **Profile** — achievements, progress and settings.

Include a persistent language switcher on relevant screens.

Maintain separate learning progress for each selected language and learner profile.

Do not overwhelm users with nested menus.

## 9. Home dashboard

Design a beautiful personalized dashboard with:

- Friendly greeting.
- Current language.
- Continue Learning card.
- Daily goal progress.
- Current learning streak.
- Today's recommended lesson.
- Daily challenge.
- Words learned.
- Letters mastered.
- Recent achievements.
- Quick actions for Speak, Write, Listen and Review.

Prioritize the Continue Learning action.

Users should be able to resume their last lesson with a single tap.

## 10. Curriculum and learning stages

Create a flexible educational hierarchy:

```text
Language
  └── Level
       └── Unit
            └── Lesson
                 └── Exercise
                      └── Attempt
```

Implement the following curriculum stages:

1. Introduction to the script.
2. Vowels.
3. Consonants.
4. Vowel-consonant combinations.
5. Special characters and script-specific rules.
6. Syllables.
7. Basic words.
8. Everyday vocabulary.
9. Short phrases.
10. Simple sentences.
11. Reading comprehension.
12. Basic conversations.
13. Pronunciation refinement.
14. Advanced revision and mastery.

Each language must define its own pedagogically appropriate sequence.

Do not assume that every Indian script has the same alphabet structure or learning rules.

## 11. Letter learning module

Each letter lesson must contain:

- Large native-script letter.
- Letter classification.
- Pronunciation audio.
- Optional transliteration.
- Articulation explanation.
- Writing animation.
- Example words.
- Illustrations.
- Common pronunciation mistakes.
- Similar-looking letters.
- Similar-sounding letters.

Provide accessible learning actions:

- Listen.
- Repeat.
- Speak.
- Trace.
- Write.
- Test.

### Example: Tamil letter learning

For the letter அ:

- Display அ prominently.
- Play a verified native pronunciation.
- Show அ for அம்மா with an appropriate illustration.
- Allow the learner to pronounce the letter.
- Evaluate the spoken sound using Olineri Core.
- Animate an educator-validated writing path.
- Allow guided tracing.
- Allow independent writing.

Complete the lesson when the learner meets the required mastery criteria or offers an accessible alternative for unsupported activities.

## 12. Pronunciation assessment engine

Create a dedicated Pronunciation Service and Olineri adapter.

Support assessment of:

- Individual letters.
- Phonemes.
- Syllables.
- Words.
- Phrases.
- Sentences.

### Processing workflow

1. Display the target text.
2. Play the reference pronunciation.
3. Allow the user to start recording.
4. Show microphone activity and audio waveform.
5. Stop recording automatically or manually.
6. Validate audio quality.
7. Detect silence, clipping and excessive background noise.
8. Convert audio into the format required by Olineri Core.
9. Execute the actual offline pronunciation assessment.
10. Receive phoneme-level results.
11. Map the results to native-script grapheme clusters.
12. Display actionable feedback.
13. Save the assessment summary.
14. Offer another attempt.

### Application-level result contract

Design an application-owned assessment model containing:

- Target text.
- Language locale.
- Overall score, when valid.
- Word-level results.
- Grapheme-level results.
- Phoneme-level results.
- Confidence or quality status.
- Detected pronunciation issues.
- Articulatory suggestions.
- Assessment availability.
- Model and engine versions.

Map these fields to verified Olineri APIs.

Do not fabricate information unsupported by the SDK.

Use distinct results for invalid audio, insufficient confidence, unsupported language, missing model and genuine pronunciation errors.

### Feedback interface

Display:

- Green with a check icon for correctly pronounced portions.
- Amber with a suggestion icon for portions requiring practice.
- Red with a clearly worded correction when supported by a reliable assessment.
- Neutral styling for unevaluated characters.

Do not rely on color alone.

Highlight complete grapheme clusters rather than corrupting Indic combining characters.

Provide encouraging feedback such as:

- Excellent pronunciation!
- Listen carefully and try again.
- Try this sound a little longer.
- Focus on the highlighted sound.
- Let's practice this sound together.

### Linguistic considerations

Support legitimate language-specific pronunciation variation.

Examples:

- Tamil liquid and rhotic distinctions.
- Hindi schwa deletion.
- Sanskrit vowel length, aspiration and visarga.
- Telugu vowel length and consonant gemination.

Do not penalize valid dialectal pronunciation variants.

Calibrate scores against diverse native-speaker and learner recordings, including children where appropriate consent and data governance exist.

## 13. Reference audio and listening

Implement a separate Reference Audio Service.

Support:

- Native-speaker recordings.
- Normal-speed playback.
- Slow playback.
- Repeat playback.
- Word-by-word playback where real segmentation is available.
- Offline audio files.

Prefer educator-reviewed, licensed native-speaker recordings.

Use device text-to-speech only when a suitable voice is confirmed and educationally validated.

Do not assume that pronunciation assessment also provides text-to-speech functionality.

## 14. Handwriting and tracing engine

Implement a separate handwriting module using React Native Skia.

Support finger and stylus input.

### Writing practice modes

1. Watch the letter-writing animation.
2. Trace a dotted letter.
3. Trace with stroke-direction guidance.
4. Write within an outline.
5. Copy a displayed letter.
6. Write independently from memory.
7. Write a letter after hearing its sound.

### Canvas controls

- Clear.
- Undo.
- Redo.
- Show guide.
- Replay strokes.
- Practice again.
- Check writing.

### Assessment

Create reference stroke templates for each supported character.

Each template should contain:

- Character ID.
- Script.
- Stroke paths.
- Accepted stroke variations.
- Stroke direction.
- Start and end positions.
- Relative placement.
- Version.
- Educator approval status.

Evaluate:

- Shape similarity.
- Stroke coverage.
- Relative proportions.
- Direction.
- Placement.
- Completeness.
- Stroke sequence when pedagogically appropriate.

Normalize translation, scale, device density and sampling differences.

Consider path-distance algorithms, resampling and dynamic time warping for guided stroke matching.

Permit legitimate handwriting styles.

A template-matching score must not be represented as reliable unconstrained handwriting recognition.

For free-form recognition, integrate a separately validated offline recognition model if available.

### Handwriting feedback

Show:

- Correct strokes.
- Incomplete portions.
- Incorrect starting points.
- Direction guidance.
- Areas requiring practice.
- A side-by-side comparison with the reference letter.

Avoid judging handwriting based solely on total stroke count.

## 15. Spelling and word-building module

Implement multiple spelling exercises.

### Listen and spell

Play a word and allow users to construct it.

### Match letters

Match spoken letter sounds with written letters.

### Arrange letters

Provide native-script tiles that users arrange into the correct word.

### Fill in the blanks

Display a word with one or more missing characters.

### Picture to word

Show an illustration and ask users to select or construct the word.

### Dictation

Play a word or sentence, then allow typing or handwriting.

### Unicode handling

Indian languages require specialized Unicode handling.

Implement:

- NFC normalization where appropriate.
- Grapheme-cluster segmentation.
- Orthographic syllable handling.
- Combining-mark awareness.
- Language-aware word segmentation.
- Script-specific normalization rules.

Never split Indic words blindly by JavaScript string positions or Unicode code points.

Keep written spelling accuracy distinct from spoken pronunciation accuracy.

## 16. Vocabulary module

Organize vocabulary into thematic categories:

- Family.
- Animals.
- Birds.
- Fruits.
- Vegetables.
- Food.
- Numbers.
- Colors.
- Body parts.
- School.
- Home.
- Travel.
- Festivals.
- Nature.
- Everyday actions.
- Common conversations.

Each vocabulary item must include:

- Native-script word.
- Meaning.
- Optional transliteration.
- Audio.
- Illustration.
- Example sentence.
- Difficulty.
- Related words.
- Pronunciation target.
- Searchable tags.

All educational content must undergo native-language educator review before publication.

## 17. Sentence learning module

Implement:

- Listen and repeat.
- Speak the sentence.
- Rearrange words.
- Complete the sentence.
- Match sentences to pictures.
- Match sentences to meanings.
- Read aloud.
- Sentence dictation.
- Basic conversation simulation.

Use Olineri Core to assess supported target sentences.

Highlight individual words and grapheme groups based on actual alignment information.

Allow users to replay difficult portions using properly segmented reference audio.

## 18. Gamification system

Create an original, friendly educational game experience.

### Learning journey

Display an illustrated map with progressively unlocked lessons and environments.

Possible environments:

- Letter Garden.
- Sound Forest.
- Word Village.
- Writing Studio.
- Sentence City.
- Conversation Kingdom.

Build a distinctive visual identity rather than copying an existing educational application's design.

### Experience points

Example configurable rewards:

| Activity | XP |
|---|---:|
| Complete a letter lesson | 10 |
| Complete a pronunciation exercise | 15 |
| Complete a writing exercise | 15 |
| Complete a word lesson | 20 |
| Complete a sentence lesson | 25 |
| Complete a unit | 50 |
| Complete a daily challenge | 30 |

Prevent duplicate XP awards using immutable, uniquely identified reward events.

### Other game mechanics

- Daily goals.
- Learning streaks.
- Stars.
- Achievement badges.
- Skill levels.
- Weekly challenges.
- Personal records.
- Mastery milestones.
- Unlockable mascot accessories.
- Celebration animations.

Avoid addictive reward loops, shame-based notifications, loss of earned progress and mandatory competitive leaderboards.

Never prevent users from practicing already learned material.

## 19. Educational mini-games

Implement these reusable game types:

1. Find the Letter.
2. Listen and Match.
3. Letter Memory Cards.
4. Word Puzzle.
5. Picture Match.
6. Missing Letter.
7. Pronunciation Challenge.
8. Writing Challenge.
9. Sentence Builder.
10. Sound Detective.
11. Match the Meaning.
12. Vocabulary Quiz.
13. Similar Sound Challenge.
14. Story Comprehension.

Every mini-game must have a defined educational objective, configurable difficulty, clear instructions and accessible alternatives.

Games must operate offline when content is installed.

## 20. Adaptive learning engine

Create a mastery model for each learnable item.

Track independently:

- Letter recognition.
- Listening comprehension.
- Pronunciation.
- Handwriting.
- Spelling.
- Vocabulary comprehension.
- Reading.

Mastery states:

- Not Started.
- Introduced.
- Learning.
- Practicing.
- Proficient.
- Mastered.
- Revision Due.

Use spaced repetition and performance-based revision scheduling.

Prioritize:

- Frequently incorrect letters.
- Confusing sounds.
- Repeated handwriting mistakes.
- Low-confidence assessments.
- Overdue revision items.

Do not unlock advanced levels based exclusively on experience points.

Use configurable mastery criteria and multiple successful attempts.

## 21. Learning progress and persistence

Automatically save progress after every completed exercise and valid assessment.

Support:

- Resume after closing the app.
- Resume after device restart.
- Multiple learner profiles.
- Independent language progress.
- Lesson history.
- Exercise history.
- Assessment history.
- Daily activity records.
- Mastery history.
- Achievements.
- Learning streaks.
- Bookmarked vocabulary.
- Difficult letters and words.
- Scheduled revisions.

Use transactional SQLite writes.

Ensure that duplicate events and interrupted sessions do not corrupt learning progress.

### Database entities

Design normalized SQLite tables with migrations, foreign keys, indexes and appropriate constraints:

- learner_profiles
- languages
- language_packages
- levels
- units
- lessons
- exercises
- letters
- phonemes
- vocabulary
- sentences
- learning_assets
- stroke_templates
- exercise_attempts
- pronunciation_results
- handwriting_results
- mastery_records
- learning_sessions
- user_progress
- revision_queue
- achievements
- earned_achievements
- reward_events
- daily_activity
- streaks
- bookmarks
- user_settings
- sync_queue

Use globally unique IDs and versioned content references.

Store timestamps consistently while calculating daily activity according to the learner's local time zone.

Create tested migrations for every schema update.

## 22. Language package architecture

Separate pronunciation models from educational content so each can be updated independently.

A language package should provide:

- Manifest.
- Language metadata.
- Script configuration.
- Alphabet definitions.
- Pronunciation targets.
- Phoneme information.
- Vocabulary.
- Sentences.
- Lessons.
- Reference audio.
- Illustrations.
- Stroke templates.
- Game configurations.
- Assessment rules.
- License information.
- Content version.
- Minimum compatible engine version.
- File checksums.
- Signature metadata.

Reuse Olineri's existing pronunciation-package format and security mechanisms where supported.

Define a separate versioned schema for application learning content.

Implement:

- Package discovery.
- Download.
- Pause and resume.
- Integrity and signature verification.
- Atomic installation.
- Version compatibility.
- Rollback on failed updates.
- Package removal.
- Storage management.

Protect against path traversal, malformed manifests, excessive extraction sizes and invalid signatures.

Never delete learner progress when uninstalling a language package.

## 23. UI/UX design system

Follow current Apple Human Interface Guidelines and Material Design 3 principles.

References:

https://developer.apple.com/design/human-interface-guidelines/

https://m3.material.io/

Build a modern, graphics-rich, premium educational interface.

### Visual style

- Original friendly illustrations.
- Soft rounded cards.
- Generous spacing.
- Large readable native-script characters.
- Clearly defined visual hierarchy.
- Subtle shadows.
- Meaningful micro-interactions.
- Smooth page transitions.
- Accessible light and dark themes.
- Age-neutral visual options.

### Suggested color system

- Primary: #4F46E5 — Indigo.
- Secondary: #14B8A6 — Teal.
- Achievement: #F59E0B — Amber.
- Success: #16A34A.
- Error: #DC2626.
- Light background: #F8FAFC.
- Primary text: #0F172A.

Create semantic design tokens for colors, typography, spacing, elevation, border radius and animations.

Validate contrast instead of assuming every proposed color pair is accessible.

### Typography

Use readable, appropriately licensed fonts for each Indic script, including suitable Noto Sans families where appropriate.

Ensure:

- Correct conjunct and combining-character rendering.
- No clipping of vowel signs.
- Appropriate line heights.
- Dynamic font scaling.
- Consistent alignment across scripts.

### Interaction design

- Minimum 44-point iOS and 48-dp Android interactive targets.
- One primary action per lesson screen.
- Clear back navigation.
- Native platform permission dialogs.
- Platform-appropriate navigation transitions.
- Reduced-motion support.
- Optional haptic feedback.
- VoiceOver and TalkBack support.
- Landscape and tablet-responsive layouts.

Do not use unnecessary explanatory text, excessive decorative UI or complex menus.

## 24. Mandatory screens

Implement the following screens with all relevant empty, loading, success, error and disabled states:

1. Splash screen.
2. Welcome.
3. Learner profile selection.
4. Interface language selection.
5. Learning language selection.
6. Learning level selection.
7. Daily goal selection.
8. Language package download.
9. Home dashboard.
10. Learning journey.
11. Curriculum unit.
12. Lesson introduction.
13. Alphabet library.
14. Letter detail.
15. Audio listening.
16. Pronunciation recording.
17. Pronunciation results.
18. Guided handwriting.
19. Free-writing practice.
20. Handwriting results.
21. Vocabulary categories.
22. Word detail.
23. Spelling exercise.
24. Sentence learning.
25. Reading practice.
26. Games library.
27. Mini-game session.
28. Daily challenge.
29. Revision center.
30. Placement assessment.
31. Lesson completion.
32. Unit completion.
33. Achievements.
34. Progress analytics.
35. Bookmarks.
36. Search.
37. Profile.
38. Settings.
39. Language package management.
40. Privacy and data management.
41. Help and support.

## 25. Accessibility and child-friendly design

Support users with different ages and abilities.

Implement:

- Screen-reader labels.
- Large text.
- High-contrast mode.
- Reduced motion.
- Audio instructions.
- Adjustable lesson pace.
- Untimed practice.
- Accessible alternatives to speaking and writing activities.
- Support for motor and speech differences.

Do not treat inability to use the microphone or touchscreen as a learning failure.

When intended for children, implement age-appropriate privacy controls and parental consent where applicable.

No behavioral advertising, unnecessary tracking, public child profiles or unmoderated social interactions.

## 26. Offline-first requirements

After installation of the required language packages, users must be able to:

- Access lessons.
- Play audio.
- Practice letters.
- Complete writing exercises.
- Take pronunciation assessments where supported.
- Play games.
- Review progress.
- Earn achievements.
- Resume lessons.

All essential functionality must work in airplane mode.

Internet access may be used for:

- Downloading content packages.
- Checking content updates.
- Optional account backup and synchronization.
- User-initiated support.

No mandatory cloud inference.

## 27. Optional backend and synchronization

Keep the first release fully functional without a backend.

Design an optional NestJS and PostgreSQL backend for future use.

Potential services:

- Authentication.
- User-controlled progress backup.
- Cross-device synchronization.
- Content distribution.
- Package version management.
- Educator content management.
- Account deletion.

Use AWS S3 and CloudFront for scalable distribution of signed language packages.

Implement idempotent synchronization events, conflict handling and retry policies.

Never upload microphone recordings or raw handwriting data by default.

Make any data sharing explicit and optional.

## 28. Security and privacy

Implement:

- Secure credential storage.
- Minimal platform permissions.
- Signed package verification.
- TLS for network communication.
- Dependency vulnerability scanning.
- License compliance.
- Secure local data handling.
- Secret management.
- Configurable redacted logging.
- Data export.
- Local profile deletion.
- Account deletion if accounts are introduced.

Process microphone audio on-device.

Release audio buffers after processing and avoid writing raw recordings to disk unless the learner explicitly requests recording retention.

Never include private assessment audio or sensitive data in crash reports.

Document a threat model and applicable child privacy requirements.

## 29. Performance and reliability

Set measurable performance targets and benchmark them on representative low-end, mid-range and high-end devices.

Include targets for:

- Cold startup.
- Lesson loading.
- Navigation responsiveness.
- Handwriting rendering at 60 FPS on supported devices.
- Audio recording responsiveness.
- Pronunciation assessment latency.
- Model loading time.
- Memory consumption.
- Battery consumption.
- Language package storage.

Run native inference outside the UI thread.

Load models on demand, reuse sessions where supported and release unused resources.

Implement memory-pressure handling, cancellation, lifecycle management and recovery from audio interruptions.

Handle incoming calls, backgrounding, headphones, Bluetooth audio and microphone permission changes.

Do not report mock-backend benchmarks as production inference performance.

## 30. Automated testing

Implement comprehensive testing:

### Unit tests

- Learning engine.
- Mastery calculations.
- XP calculations.
- Revision scheduling.
- Grapheme segmentation.
- Content validation.
- Handwriting geometry.
- SQLite repositories.

### Integration tests

- Olineri native bridge.
- Actual production model inference.
- Audio recording.
- Language package installation.
- Database migrations.
- Progress persistence.
- Offline operation.
- Failed downloads.
- Interrupted lessons.

### End-to-end tests

- Complete onboarding.
- Learn a letter.
- Listen to a letter.
- Pronounce a letter.
- Trace and write a letter.
- Complete a spelling exercise.
- Complete a word lesson.
- Speak a sentence.
- Earn an achievement.
- Resume after restarting the application.
- Switch learning languages.
- Complete activities in airplane mode.

### Linguistic validation

Create educator-reviewed test datasets for each supported language.

Include correct and incorrect pronunciation examples, dialect variation, silence, noise, child voices where appropriately authorized, and common learner mistakes.

Measure false acceptance and false rejection rates.

Do not claim pronunciation accuracy without meaningful evaluation evidence.

## 31. CI/CD and release engineering

Configure GitHub Actions with:

- Dependency installation.
- Type checking.
- Linting.
- Formatting validation.
- Unit tests.
- Integration tests.
- Content schema validation.
- Dependency security scanning.
- Native build verification.
- Android release builds.
- iOS build verification on macOS runners.
- Artifact publishing.

Prepare:

- Development environment.
- Internal testing environment.
- Production environment.
- Android AAB.
- Android test APK.
- iOS archive and TestFlight workflow.
- Environment-specific configuration.
- Release notes.
- Privacy policy draft.
- Store privacy disclosure checklist.
- Open-source notices.
- Software bill of materials.
- Rollback procedure.

Use secure signing credentials supplied through CI secrets.

Do not commit signing keys, passwords or API credentials.

## 32. Implementation milestones

### Milestone 1 — SDK verification and architecture

- Audit Olineri Core.
- Verify native builds.
- Verify actual model availability.
- Establish project architecture.
- Configure CI/CD.
- Create an SDK capability report.

### Milestone 2 — UI foundation

- Design system.
- Navigation.
- Onboarding.
- Language selection.
- Home dashboard.
- Accessibility foundation.

### Milestone 3 — Tamil vertical slice

- Alphabet curriculum.
- Reference audio.
- Real pronunciation assessment.
- Tracing and handwriting.
- Spelling.
- Progress persistence.
- Lesson completion.

Validate the complete learning experience before expanding.

### Milestone 4 — Learning and gamification engines

- Structured curriculum.
- XP.
- Achievements.
- Streaks.
- Adaptive learning.
- Spaced repetition.
- Educational games.

### Milestone 5 — Multilingual expansion

- Hindi.
- Telugu.
- Sanskrit.
- Independent content packages.
- Language-specific validation.

### Milestone 6 — Expanded learning activities

- Vocabulary.
- Word pronunciation.
- Sentence pronunciation.
- Reading comprehension.
- Conversation practice.
- Advanced writing exercises.

### Milestone 7 — Malayalam and Kannada

- Content packages.
- Script-specific handwriting templates.
- Required Olineri language and acoustic model extensions.
- Linguistic and pronunciation validation.

### Milestone 8 — Production hardening

- Security audit.
- Accessibility audit.
- Performance benchmarking.
- Storage and memory testing.
- Real-device testing.
- App Store and Google Play release preparation.

## 33. Required documentation and deliverables

Generate:

- Product requirements document.
- System architecture diagrams.
- Architectural decision records.
- Database schema and ER diagram.
- Language package specification.
- Content authoring guide.
- Olineri integration guide.
- UI design system documentation.
- Pronunciation evaluation documentation.
- Handwriting algorithm documentation.
- Testing strategy.
- Security threat model.
- Developer setup guide.
- Deployment guide.
- Release checklist.
- Known limitations.
- Complete working source code.

## 34. Definition of done

The application is release-ready only when:

- Android and iOS builds succeed.
- Real SDK-based pronunciation assessment is verified for advertised languages.
- Reference audio is educator-reviewed.
- Handwriting assessment functions without fabricated scores.
- Learning progress persists correctly.
- Gamification rewards are awarded correctly.
- Navigation is simple and consistent.
- Core learning features function offline.
- Accessibility checks pass.
- Database migrations are tested.
- Security and privacy reviews are complete.
- Language content is verified.
- Release builds contain no mock services or placeholder features.
- All advertised capabilities have meaningful automated and manual acceptance tests.

## 35. Coding agent execution instructions

Start by inspecting the current workspace and Olineri Core repository.

Produce the following before implementation:

1. Repository capability analysis.
2. Dependency compatibility matrix.
3. Recommended architecture.
4. Database schema.
5. Screen inventory.
6. Feature implementation roadmap.
7. Technical risk register.
8. Proposed directory structure.
9. Test and acceptance criteria.

Then implement milestone by milestone.

After each milestone:

- Build the application.
- Run tests.
- Fix discovered defects.
- Update implementation documentation.
- Report completed functionality and remaining limitations.

Do not stop after generating a plan or static UI.

Do not create non-functional buttons, fake assessment outputs or placeholder production services.

Do not make destructive changes to Olineri Core. Propose SDK changes separately with appropriate tests.

The final outcome must be a maintainable, extensible Indian-language learning application that can be independently built, tested and prepared for distribution on both Android and iOS.