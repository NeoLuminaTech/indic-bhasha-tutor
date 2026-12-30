/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type DB, migrate, save } from "../src/db";
import { streak, localDay, mastery } from "../src/engine";
import { schema, tamil } from "../language-packs/tamil";
import { olineri } from "../src/olineri";
function fixture() {
  const sql = new DatabaseSync(":memory:");
  const db: DB = {
    execSync: (q) => sql.exec(q),
    runSync: (q, ...p) => ({
      changes: Number(sql.prepare(q).run(...p).changes),
    }),
    getAllSync: <T>(q: string, ...p: (string | number)[]) =>
      sql.prepare(q).all(...p) as T[],
    withTransactionSync(fn) {
      sql.exec("BEGIN");
      try {
        fn();
        sql.exec("COMMIT");
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  };
  migrate(db);
  migrate(db);
  db.execSync(
    "INSERT INTO learner_profiles VALUES('p','A',5,'en'),('q','B',10,'ta')",
  );
  return db;
}
const a = {
  id: "1",
  item: "அ",
  profile: "p",
  pack: "ta-IN@1",
  skill: "recognize",
  correct: 1,
  day: "2026-1-1",
  at: 100,
  seconds: 8,
};
test("migration, retry, scoped XP and cascade", () => {
  const db = fixture();
  for (const row of [
    a,
    a,
    { ...a, id: "2" },
    { ...a, id: "3", profile: "q" },
    { ...a, id: "4", pack: "other" },
    { ...a, id: "5", correct: 0 },
  ])
    save(db, row);
  assert.equal(db.getAllSync("select * from exercise_attempts").length, 5);
  assert.equal(db.getAllSync("select * from reward_events").length, 3);
  db.execSync("DELETE FROM learner_profiles WHERE id='p'");
  assert.equal(db.getAllSync("select * from exercise_attempts").length, 1);
  assert.equal(db.getAllSync("select * from reward_events").length, 1);
});
test("failed reward rolls back attempt", () => {
  const db = fixture();
  db.execSync(
    "CREATE TRIGGER interrupt BEFORE INSERT ON reward_events BEGIN SELECT RAISE(ABORT,'stop'); END",
  );
  assert.throws(() => save(db, a), /stop/);
  assert.equal(db.getAllSync("select * from exercise_attempts").length, 0);
});
test("skills are independent and errors schedule practice", () => {
  assert.equal(mastery([a], a.item, "spell").state, "Not started");
  assert.equal(
    mastery(Array(5).fill(a), a.item, a.skill, 101).state,
    "Mastered",
  );
  assert.equal(
    mastery([a, { ...a, correct: 0 }], a.item, a.skill, 60200).state,
    "Revision due",
  );
});
test("local year boundary", () => {
  assert.equal(
    streak(
      [a, { ...a, day: localDay(new Date(2025, 11, 31)) }],
      new Date(2026, 0, 2),
    ),
    2,
  );
});
test("authored tiles preserve combining signs", () => {
  assert.equal(tamil.lessons.length, 247);
  assert.equal(tamil.lessons[0].kind, "word");
  assert.deepEqual(tamil.lessons[0].tiles, ["அ", "ம்", "மா"]);
  assert.throws(() =>
    schema.parse({
      ...tamil,
      lessons: [
        { ...tamil.lessons[0], tiles: ["அ", "ம", "்", "மா"] },
        ...tamil.lessons.slice(1),
      ],
    }),
  );
});
test("speech unavailable in every locale", () => {
  for (const locale of ["ta-IN", "te-IN", "sa-IN", "hi-IN", "ml-IN", "kn-IN"]) {
    const result = olineri.availability({ locale, text: "அ" });
    assert.equal(result.available, false);
    assert.ok(!("score" in result));
  }
});
import { remember } from "../src/db";
test("v1 upgrade preserves history and resumes incomplete quizzes", () => {
  const db = fixture();
  save(db, a);
  db.execSync("DROP TABLE resume; PRAGMA user_version=1");
  migrate(db);
  assert.equal(db.getAllSync("SELECT * FROM exercise_attempts").length, 1);
  remember(db, a.profile, a.pack, a.item, a.skill);
  save(db, { ...a, id: "retry", correct: 0 });
  migrate(db);
  assert.equal(db.getAllSync("SELECT * FROM resume").length, 1);
  save(db, { ...a, id: "success" });
  assert.equal(db.getAllSync("SELECT * FROM resume").length, 0);
});
import { journey } from "../src/engine";
test("lesson requires repeated recognition plus meaning and spelling", () => {
  const history = [a, { ...a, id: "2" }, { ...a, id: "3", skill: "meaning" }];
  assert.equal(journey(history, [a.item], 101).recommended?.skill, "spell");
  assert.equal(
    journey([...history, { ...a, id: "4", skill: "spell" }], [a.item], 101)
      .completed,
    1,
  );
});
import { extend, fraction } from "../src/ink";
test("ink edits preserve prior paths and replay strokes in order", () => {
  const ink = ["M1 2", "M4 5"];
  assert.deepEqual(extend(ink, 7, 8), ["M1 2", "M4 5 L7 8"]);
  assert.deepEqual(ink, ["M1 2", "M4 5"]);
  assert.equal(extend(ink, NaN, 8), ink);
  assert.deepEqual(
    [0, 1, 2].map((i) => fraction(1.25, i)),
    [1, 0.25, 0],
  );
});

test("every Tamil letter has a unique recognition prompt and the correct parts", () => {
  const { lessons } = tamil;
  const vowels = Array.from("அஆஇஈஉஊஎஏஐஒஓஔ");
  const bases = Array.from("கஙசஞடணதநபமயரலவழளறன");
  assert.equal(new Set(lessons.map((l) => l.latin)).size, 247);
  assert.deepEqual(
    lessons.slice(0, 31).map((l) => l.glyph),
    [...vowels, ...bases.map((b) => b + "்"), "ஃ"],
  );
  const glyphs = new Map(lessons.map((l) => [l.glyph, l]));
  for (const lesson of lessons.slice(0, 31)) {
    assert.equal(lesson.kind, "word");
    for (const tile of lesson.tiles) assert.ok(glyphs.has(tile), tile);
  }
  for (const base of bases) {
    const row = "க கா கி கீ கு கூ கெ கே கை கொ கோ கௌ".split(" ");
    row.forEach((model, i) => {
      const lesson = glyphs.get(model.replace("க", base));
      assert.ok(lesson?.kind === "compound");
      assert.deepEqual(lesson.parts, [base + "்", vowels[i]]);
      assert.equal(
        lesson.latin,
        glyphs.get(base + "்")!.latin + glyphs.get(vowels[i])!.latin,
      );
    });
  }
});
