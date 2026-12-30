import { journey } from "../src/engine";
import { useState, useMemo, useEffect } from "react";
import {
  View,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
  Linking,
  Share,
  Text,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSQLiteContext } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import { create } from "zustand";
import i18n from "i18next";
import { Action, Label, Card, Bird, usePalette } from "../src/ui";
import { initialPack as content } from "../language-packs";
import { remember, save, type Attempt } from "../src/db";
import { localDay, streak } from "../src/engine";
import { olineri } from "../src/olineri";
import { Quiz, type Skill } from "../src/Quiz";
import { Pad } from "../src/Pad";
const tabs = ["Home", "Learn", "Practice", "Games", "Profile"] as const;
type Page =
  | (typeof tabs)[number]
  | "Welcome"
  | "New"
  | "Language"
  | "Level"
  | "Goal"
  | "Lesson"
  | "Write"
  | "Quiz"
  | "Review"
  | "Saved";
const useRoute = create<{ page: Page; go: (page: Page) => void }>((set) => ({
  page: "Welcome",
  go: (page) => set({ page }),
}));
void i18n.init({
  lng: "en",
  fallbackLng: "en",
  resources: {
    ta: {
      translation: {
        Home: "முகப்பு",
        Learn: "கற்க",
        Practice: "பயிற்சி",
        Games: "விளையாட்டு",
        Profile: "சுயவிவரம்",
        Continue: "தொடர்க",
      },
    },
    en: { translation: {} },
  },
});
type Profile = { id: string; name: string; goal: number; ui: string };
const pack = content.locale + "@" + content.version;
const lessons = content.lessons;
const groups = [...new Set(lessons.map((x) => x.group))];
export default function IndicBhashaTutor() {
  const db = useSQLiteContext();
  const { page, go } = useRoute();
  const theme = usePalette();
  const [revision, refresh] = useState(0);
  const [selected, select] = useState("");
  const [name, rename] = useState("");
  const [startAt, start] = useState<Skill | "Lesson">("Lesson");
  const [custom, changeGoal] = useState("");
  const [lang, language] = useState("en");
  const [index, focus] = useState(0);
  const [skill, mode] = useState<Skill>("recognize");
  const [group, setGroup] = useState(groups[0]);
  const [query, search] = useState("");
  const [profiles, rows, points, stars] = useMemo(
    () =>
      [
        db.getAllSync<Profile>("SELECT * FROM learner_profiles"),
        db.getAllSync<Attempt>(
          "SELECT * FROM exercise_attempts WHERE profile=? AND pack=? ORDER BY at,rowid",
          selected,
          pack,
        ),
        db.getAllSync<{ xp: number }>(
          "SELECT coalesce(sum(xp),0) xp FROM reward_events WHERE profile=? AND pack=?",
          selected,
          pack,
        )[0].xp,
        db
          .getAllSync<{ item: string }>(
            "SELECT item FROM bookmarks WHERE profile=? AND pack=?",
            selected,
            pack,
          )
          .map((x) => x.item),
      ] as const,
    [db, selected, revision],
  );
  const profile = profiles.find((p) => p.id === selected);
  const t = (key: string) => i18n.t(key, { lng: profile?.ui || lang });
  const input = {
    color: theme.ink,
    borderColor: "#94a3b8",
    borderWidth: 1,
    padding: 16,
    borderRadius: 16,
    fontSize: 18,
  };
  const l = lessons[index];
  const compound = l.kind === "compound";
  const daily = Math.floor(Date.now() / 86400000) % lessons.length;
  const { review, completed, recommended, steps } = journey(
    rows,
    lessons.map((l) => l.glyph),
  );
  const progress = steps.map((step) =>
    step.skills.find((s) => s.skill === "recognize")!,
  );
  const current = recommended?.i ?? 0;
  const pending =
    page === "Home"
      ? db.getAllSync<{ item: string; skill: Skill | "Lesson" | "Write" }>(
          "SELECT item,skill FROM resume WHERE profile=? AND pack=?",
          selected,
          pack,
        )[0]
      : undefined;
  const resume = pending
    ? Math.max(
        0,
        lessons.findIndex((x) => x.glyph === pending.item),
      )
    : current;
  const minutes =
    rows
      .filter((r) => r.day === localDay())
      .reduce((sum, r) => sum + r.seconds, 0) / 60;
  function open(i: number, p: Page = "Lesson") {
    if (p !== "Quiz") remember(db, selected, pack, lessons[i].glyph, p);
    setGroup(lessons[i].group);
    focus(i);
    go(p);
  }
  function quiz(s: Skill, i = index) {
    remember(db, selected, pack, lessons[i].glyph, s);
    mode(s);
    open(i, "Quiz");
  }
  function enter(id: string) {
    select(id);
    search("");
    setGroup(groups[0]);
    focus(0);
    go("Home");
  }
  function add(goal: number) {
    const id = randomUUID();
    db.withTransactionSync(() => {
      db.runSync(
        "INSERT INTO learner_profiles VALUES(?,?,?,?)",
        id,
        name.trim() || "Guest",
        goal,
        lang,
      );
      remember(db, id, pack, lessons[0].glyph, startAt);
    });
    refresh((v) => v + 1);
    enter(id);
  }
  const back: Partial<Record<Page, Page>> = {
    New: "Welcome",
    Language: "New",
    Level: "Language",
    Goal: "Level",
    Write: "Lesson",
    Quiz: "Lesson",
    Lesson: "Learn",
    Review: "Practice",
    Saved: "Profile",
  };
  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (back[page]) {
        go(back[page]!);
        return true;
      }
      return false;
    });
    return () => listener.remove();
  }, [page]);
  function library(saved = false) {
    const term = query.trim().normalize("NFC").toLowerCase();
    const matches = lessons
      .map((x, i) => ({ x, i }))
      .filter(({ x }) => {
        if (saved && !stars.includes(x.glyph)) return false;
        if (!term) return saved || x.group === group;
        return [
          x.glyph,
          x.latin,
          ...(x.kind === "word" ? [x.word, x.meaning] : x.parts),
        ].some((v) => v.toLowerCase().includes(term));
      })
      .sort(
        (a, b) =>
          Number([b.x.glyph, b.x.latin].includes(term)) -
          Number([a.x.glyph, a.x.latin].includes(term)),
      );

    return (
      <>
        <TextInput
          accessibilityLabel="Search lessons"
          placeholder="Search letters or words"
          placeholderTextColor={theme.accent}
          style={input}
          value={query}
          onChangeText={search}
        />
        {!saved && !query.trim() && (
          <>
            <Label>12 vowels · 18 consonants · 1 aytham</Label>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {groups.slice(0, 3).map((g) => (
                <Action
                  key={g}
                  title={g}
                  primary={g === group}
                  go={() => setGroup(g)}
                />
              ))}
            </View>
            <Label>216 compounds · Choose a consonant</Label>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {groups.slice(3).map((g) => (
                <Action
                  key={g}
                  title={g.split(" ")[0]}
                  primary={g === group}
                  go={() => setGroup(g)}
                />
              ))}
            </View>
            <Label size={24}>{group}</Label>
          </>
        )}
        {matches.length === 0 && <Label>No matching letters</Label>}
        {matches.map(({ x, i }) => (
          <Action
            key={i}
            title={
              x.glyph +
              " · " +
              x.latin +
              "   " +
              (x.kind === "word"
                ? x.picture + " " + x.word
                : x.parts.join(" + ")) +
              "   ·   " +
              (!steps[i].next ? "✓ Complete" : progress[i].state)
            }
            go={() => open(i)}
          />
        ))}
      </>
    );
  }
  function screen() {
    switch (page) {
      case "Welcome":
        return (
          <>
            <Bird />
            <Label center size={36}>
              Indic Bhasha Tutor
            </Label>
            <Label center>Discover Tamil, one letter at a time.</Label>
            {profiles.map((p) => (
              <Action
                key={p.id}
                title={"Continue as " + p.name}
                go={() => enter(p.id)}
              />
            ))}
            <Action
              primary
              title="Get started"
              go={() => {
                rename("");
                go("New");
              }}
            />
            <Action
              title="Continue as guest"
              go={() => {
                rename("");
                go("Language");
              }}
            />
          </>
        );
      case "New":
        return (
          <>
            <Label size={30}>Who’s learning?</Label>
            <TextInput
              style={input}
              accessibilityLabel="Nickname"
              value={name}
              maxLength={24}
              placeholder="Nickname (optional)"
              placeholderTextColor={theme.accent}
              onChangeText={rename}
            />
            <Action primary title="Next" go={() => go("Language")} />
          </>
        );
      case "Language":
        return (
          <>
            <Label size={28}>Navigation language</Label>
            <Label>Lessons use English explanations.</Label>
            {["English", "தமிழ்"].map((v, i) => (
              <Action
                key={v}
                title={v}
                go={() => {
                  language(i ? "ta" : "en");
                  go("Level");
                }}
              />
            ))}
          </>
        );
      case "Level":
        return (
          <>
            <Label size={28}>Where would you like to begin?</Label>
            {(["Lesson", "recognize", "meaning", "spell"] as const).map(
              (s, i) => (
                <Action
                  key={s}
                  title={
                    [
                      "I'm new to Tamil",
                      "I know some letters",
                      "I can read words",
                      "I want to practice spelling",
                    ][i]
                  }
                  go={() => {
                    start(s);
                    go("Goal");
                  }}
                />
              ),
            )}
          </>
        );
      case "Goal":
        return (
          <>
            <Card>
              <Label size={34}>அ தமிழ்</Label>
              <Label>Tamil · Installed offline</Label>
              <Label>247 letters · Reading, writing and spelling</Label>
            </Card>
            <Label size={24}>Daily quiz goal</Label>
            {[5, 10, 15].map((g) => (
              <Action key={g} title={g + " minutes"} go={() => add(g)} />
            ))}
            <TextInput
              style={input}
              accessibilityLabel="Custom daily minutes"
              keyboardType="number-pad"
              placeholder="Custom minutes (1–120)"
              placeholderTextColor={theme.accent}
              value={custom}
              onChangeText={changeGoal}
              maxLength={3}
            />
            {/^[1-9][0-9]*$/.test(custom) && Number(custom) <= 120 && (
              <Action
                primary
                title="Set custom goal"
                go={() => add(Number(custom))}
              />
            )}
          </>
        );
      case "Home":
        return (
          <>
            <Label size={30}>Hello, {profile?.name}</Label>
            <Label>
              {completed === lessons.length
                ? "★ Letter garden complete!"
                : completed + " of " + lessons.length + " lessons complete"}
            </Label>
            <Card>
              <Bird />
              <Label center size={28}>
                {lessons[resume].glyph} · Letter garden
              </Label>
              <Action
                primary
                title={t("Continue")}
                go={() =>
                  !pending && recommended && recommended.state !== "Not started"
                    ? quiz(recommended.skill, resume)
                    : pending &&
                        pending.skill !== "Lesson" &&
                        pending.skill !== "Write"
                      ? quiz(pending.skill, resume)
                      : open(
                          resume,
                          pending?.skill === "Write" ? "Write" : "Lesson",
                        )
                }
              />
            </Card>
            <Label>
              {minutes.toFixed(1)} / {profile?.goal} min today · {streak(rows)}{" "}
              day streak
            </Label>
            <View
              style={{
                height: 10,
                borderRadius: 5,
                backgroundColor: "#cbd5e1",
              }}
            >
              <View
                style={{
                  backgroundColor: "#0f766e",
                  borderRadius: 5,
                  height: 10,
                  width: `${Math.min(100, (100 * minutes) / (profile?.goal || 5))}%`,
                }}
              />
            </View>
            <Action
              title={"Daily puzzle · " + lessons[daily].glyph}
              go={() => quiz("spell", daily)}
            />
            <Action
              title={"Review · " + review.length + " due"}
              go={() => go("Review")}
            />
          </>
        );
      case "Learn":
        return (
          <>
            <Label size={28}>Letter garden</Label>
            {library()}
          </>
        );
      case "Lesson":
        return (
          <>
            <Card>
              <Label center>
                Letter {index + 1} of {lessons.length} · {progress[index].state}
              </Label>
              <Label center size={92}>
                {l.glyph}
              </Label>
              <Label center size={28}>
                {l.latin} ·{" "}
                {compound ? l.parts.join(" + ") : l.picture + " " + l.word}
              </Label>
              <Label center>{compound ? "Consonant + vowel" : l.meaning}</Label>
              <Label center>{l.group}</Label>
            </Card>
            <Action
              primary
              title="Find the letter"
              go={() => quiz("recognize")}
            />
            <Label>
              {steps[index].next
                ? compound
                  ? "Recognize twice, match the parts and build the letter."
                  : "Recognize twice, match the meaning and spell the word."
                : "✓ Lesson complete"}
            </Label>
            <Action
              title={compound ? "Match the parts" : "Match the meaning"}
              go={() => quiz("meaning")}
            />
            <Action
              title={compound ? "Build the letter" : "Build the word"}
              go={() => quiz("spell")}
            />
            <Action title="Write" go={() => open(index, "Write")} />
            <Action
              title={stars.includes(l.glyph) ? "Remove bookmark" : "Bookmark"}
              go={() => {
                db.runSync(
                  stars.includes(l.glyph)
                    ? "DELETE FROM bookmarks WHERE profile=? AND pack=? AND item=?"
                    : "INSERT INTO bookmarks VALUES(?,?,?)",
                  selected,
                  pack,
                  l.glyph,
                );
                refresh((v) => v + 1);
              }}
            />
            <Action
              title="Next letter →"
              go={() => open((index + 1) % lessons.length)}
            />
          </>
        );
      case "Quiz":
        return (
          <Quiz
            lessons={lessons}
            index={index}
            skill={skill}
            record={(id, ok, seconds) => {
              save(db, {
                id,
                profile: selected,
                pack,
                item: l.glyph,
                skill,
                correct: Number(ok),
                seconds,
                at: Date.now(),
                day: localDay(),
              });
              refresh((v) => v + 1);
            }}
            finish={() => go("Home")}
          />
        );
      case "Write":
        return (
          <>
            <Label size={28}>Write {l.glyph}</Label>
            <Pad glyph={l.glyph} />
            <Label>
              Compare your shape with the guide. Ink stays here until you leave.
            </Label>
          </>
        );
      case "Practice": {
        const status = olineri.availability({
          locale: content.locale,
          text: l.glyph,
        });
        return (
          <>
            <Label size={30}>Practice</Label>
            <Action
              primary
              title={"Write " + lessons[current].glyph}
              go={() => open(current, "Write")}
            />
            <Action title="Review letters" go={() => go("Review")} />
            <Action title="Choose another letter" go={() => go("Learn")} />
            <Label>Reference recordings unavailable.</Label>
            {!status.available && (
              <Label>Speaking assessment · {status.reason}</Label>
            )}
          </>
        );
      }
      case "Review":
        return (
          <>
            <Label size={28}>Due for review</Label>
            {!review.length && (
              <Label>All caught up. You can still practice any letter.</Label>
            )}
            {review.map((p) => (
              <Action
                key={p.i + p.skill}
                title={lessons[p.i].glyph + " · " + p.skill}
                go={() => quiz(p.skill, p.i)}
              />
            ))}
            <Action title="All letters" go={() => go("Learn")} />
          </>
        );
      case "Games":
        return (
          <>
            <Bird />
            <Label size={28}>Play at your pace</Label>
            {(["recognize", "spell", "meaning"] as const).map((s, i) => (
              <Action
                key={s}
                title={
                  [
                    "Find the letter",
                    "Build a word or letter",
                    "Match meanings or parts",
                  ][i]
                }
                go={() => quiz(s, Math.floor(Math.random() * lessons.length))}
              />
            ))}
          </>
        );
      case "Saved":
        return stars.length ? (
          library(true)
        ) : (
          <Label>Bookmark a letter to see it here.</Label>
        );
      case "Profile":
        return (
          <>
            <Label size={30}>{profile?.name}</Label>
            <Card>
              <Label size={26}>
                {points} XP · {rows.length} attempts
              </Label>
              <Label>
                {progress.filter((p) => p.count >= 5).length} mastered ·{" "}
                {
                  steps.filter((step) =>
                    step.skills.some((s) => s.skill === "spell" && s.count > 0),
                  ).length
                }{" "}
                words or letters built
              </Label>
              <Label>
                {points >= 100
                  ? "★ Garden explorer"
                  : points
                    ? "★ First steps"
                    : "Complete a quiz to earn a star."}
              </Label>
            </Card>
            <Action
              title="Bookmarks"
              go={() => {
                search("");
                setGroup(groups[0]);
                go("Saved");
              }}
            />
            <Action
              title="Switch learner"
              go={() => {
                select("");
                go("Welcome");
              }}
            />
            <Label>
              Profiles share this device. Anyone using the app can open them. No
              account or recordings.
            </Label>
            <Action
              title="Privacy policy"
              go={() => {
                const url =
                  "https://nltsravi.github.io/indic-bhasha-tutor/privacy/";
                void Linking.openURL(url).catch(() =>
                  Alert.alert("Privacy policy", url),
                );
              }}
            />
            <Action
              title="Share my progress"
              go={() =>
                void Share.share({
                  message: JSON.stringify({ profile, rows, stars, points }),
                })
              }
            />
            <Action
              title="Delete local profile"
              go={() =>
                Alert.alert(
                  "Delete this learner and all progress?",
                  profile?.name,
                  [
                    { text: "Cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: () => {
                        db.runSync(
                          "DELETE FROM learner_profiles WHERE id=?",
                          selected,
                        );
                        select("");
                        refresh((v) => v + 1);
                        go("Welcome");
                      },
                    },
                  ],
                )
              }
            />
          </>
        );
    }
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView
        key={page + index}
        scrollEnabled={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          maxWidth: 620,
          width: "100%",
          alignSelf: "center",
          padding: 20,
          gap: 14,
        }}
      >
        {back[page] && <Action title="‹ Back" go={() => go(back[page]!)} />}
        <Label>தமிழ் / Tamil</Label>
        {screen()}
      </ScrollView>
      {profile && (
        <View style={{ flexDirection: "row", backgroundColor: theme.paper }}>
          {tabs.map((tab, i) => (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: page === tab }}
              key={tab}
              onPress={() => {
                search("");
                setGroup(groups[0]);
                go(tab);
              }}
              style={{ flex: 1, paddingVertical: 12, minHeight: 56 }}
            >
              <Text
                style={{
                  textAlign: "center",
                  fontSize: 20,
                  color: theme.accent,
                }}
              >
                {["⌂", "▤", "✎", "◆", "◉"][i]}
              </Text>
              <Text
                style={{
                  textAlign: "center",
                  fontWeight: page === tab ? "900" : "400",
                  color: page === tab ? theme.accent : theme.ink,
                }}
              >
                {t(tab)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}
