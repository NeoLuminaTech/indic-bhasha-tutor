# Indic Bhasha Tutor • Google Play listing

**Release candidate materials for review.** Open preview.html locally to see the artwork and copy. Only submit fields and individual images through Play Console. The ZIP and the preview page are for handoff.

## Store setup

| Field | Proposed entry |
| --- | --- |
| App name | Indic Bhasha Tutor |
| Android package | com.indicbhasha.tutor |
| Type and category | App · Education |
| Suggested tag | Language learning, if offered in the Console |
| Default listing | English (United States) · en-US |
| Additional listing | Tamil (India) · ta-IN |
| Release name | 1.0.0 – Tamil vowels |
| Version code | Use the unique positive code from the final signed AAB. Do not use a test build code. |
| Pricing | Free is suggested for the current feature set. Confirm pricing and distribution countries with the publisher before submission. |
| Access | Guest access to all current lessons. No login or reviewer credentials required. |
| Ads and purchases | No ads or purchases implemented in the reviewed app code. Recheck the final build and all SDKs. |
| Review instructions | Continue as guest → English → I'm new to Tamil → 5 minutes → Continue. Open Learn to select any vowel. |
| Developer identity and support | Use the verified Play account name and a monitored public support email. Add an official website and contact number where applicable. The publisher is Neolumina Technologies. The privacy contact is info@neolumina.in. |
| Privacy | [Privacy policy](https://nltsravi.github.io/indic-bhasha-tutor/privacy/) · Use this URL in Play Console and link it in the app. |
| Video | Optional for this phone app. Omit the field unless an accurate preview video is available. |

## Upload map

1. In Play Console open Grow users → Store presence → Store listings. Copy title.txt, short-description.txt and full-description.txt from the appropriate language folder. The title is intentionally identical across listings. Tamil copy describes the English explanations accurately. Have a Tamil educator review the copy and lesson data before release.
2. Use en-US/icon.png for both listings. It is a 512 × 512 RGBA PNG. Upload each language's feature-graphic.png at 1024 × 500 RGB. The editable SVG originals in source use Arial Rounded MT Bold and Tamil Sangam MN. Upload the PNG exports to preserve typography.
3. The eight 1080 × 1920 RGB phone screenshots in en-US/phone are in recommended order. Use alt-text.txt in the corresponding language. The images show the actual Android API 34 app with English navigation and Tamil lessons. Tamil navigation is partial. Use the default screenshot set until localized device captures are available.
4. **Recapture before public release.** These real test-build screenshots display “Internal preview”. Retake them after content approval in the final signed build, using the same scenes. Keep the UI authentic. Check writing alignment on hardware because the emulator needed a vertical input adjustment. Capture tablet layouts on actual tablet profiles if targeting those listings.
5. Copy each release-notes.txt into its language field in the release editor. Use the language tags provided by Play Console. The existing deployment script uploads the AAB and assigns a release track. It does not upload store media or text. For store-managed release notes, use a draft and complete the fields before submitting.
6. Review the listing on phone and desktop, finish App content, and verify the internal track before production rollout. Rebuild the AAB with the new launcher icon. The prior test bundle predates the branding changes.

## App content declarations to verify

- Complete the IARC questionnaire and let it assign ratings. The current activities cover spelling, matching and writing. No chat, user-generated public content, gambling or violent gameplay was observed.
- Confirm intended age groups honestly. The product brief includes children. Check Families requirements, child data practices, profile switching and the external sharing flow before selecting child audiences.
- Audit all release dependencies and network activity before signing the Data safety declaration. SQLite stores a nickname, tab language, goals, attempts, local dates, durations, points, bookmarks and resume state on device. The Share action exports the selected profile, attempts, points and bookmarks through the OS share sheet. No account, microphone workflow, analytics or developer backend is implemented in the app code. Confirm OS backup behavior and SDK data flows separately.
- Review privacy policy, advertising ID, financial features, health, news, government affiliation and other Console declarations against the actual distribution build. Do not infer compliance from the asset checks.

## Official references

[Listing fields and contacts](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en) · [Image requirements](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) · [Release notes](https://support.google.com/googleplay/android-developer/answer/9859348?hl=en) · [Target audience](https://support.google.com/googleplay/android-developer/answer/9285070?hl=en) · [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) · [User data policy](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en)

## Regenerate the handoff

From the repository root run `node scripts/store-listing.mjs` with Node and zip installed. This checks PNG headers, file sizes and listing lengths before writing preview.html and build/store/indic-bhasha-tutor-google-play.zip. The assets/brand folder contains the Expo launcher icon and adaptive foreground. Its background is #A4F4D7. Use en-US/icon.png in the Play listing.
