type Param = string | number;
export interface DB {
  execSync(sql: string): void;
  runSync(sql: string, ...params: Param[]): { changes: number };
  getAllSync<T>(sql: string, ...params: Param[]): T[];
  withTransactionSync(body: () => void): void;
}
export function migrate(db: DB) {
  db.execSync("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;");
  const version = db.getAllSync<{ user_version: number }>(
    "PRAGMA user_version",
  )[0].user_version;
  if (version > 2) throw Error("Newer database");
  if (version === 0)
    db.withTransactionSync(() =>
      db.execSync(`
CREATE TABLE learner_profiles(id TEXT PRIMARY KEY NOT NULL,name TEXT NOT NULL,goal INTEGER NOT NULL CHECK(goal BETWEEN 1 AND 120),ui TEXT NOT NULL);
CREATE TABLE exercise_attempts(id TEXT PRIMARY KEY NOT NULL,profile TEXT NOT NULL REFERENCES learner_profiles ON DELETE CASCADE,pack TEXT NOT NULL,item TEXT NOT NULL,skill TEXT NOT NULL,correct INTEGER NOT NULL CHECK(correct IN(0,1)),at INTEGER NOT NULL,day TEXT NOT NULL,seconds INTEGER NOT NULL CHECK(seconds BETWEEN 0 AND 300));
CREATE INDEX history ON exercise_attempts(profile,pack,at);
CREATE TABLE reward_events(attempt TEXT PRIMARY KEY NOT NULL REFERENCES exercise_attempts ON DELETE CASCADE,profile TEXT NOT NULL REFERENCES learner_profiles ON DELETE CASCADE,pack TEXT NOT NULL,item TEXT NOT NULL,skill TEXT NOT NULL,xp INTEGER NOT NULL CHECK(xp>0),UNIQUE(profile,pack,item,skill));
CREATE TABLE bookmarks(profile TEXT REFERENCES learner_profiles ON DELETE CASCADE,pack TEXT,item TEXT,PRIMARY KEY(profile,pack,item)) WITHOUT ROWID;
PRAGMA user_version=1;`),
    );
  if (version < 2)
    db.withTransactionSync(() =>
      db.execSync(`
CREATE TABLE resume(profile TEXT REFERENCES learner_profiles ON DELETE CASCADE,pack TEXT,item TEXT NOT NULL,skill TEXT NOT NULL,PRIMARY KEY(profile,pack)) WITHOUT ROWID;
PRAGMA user_version=2;`),
    );
}
export function remember(
  db: DB,
  profile: string,
  pack: string,
  item: string,
  skill: string,
) {
  db.runSync(
    "INSERT INTO resume VALUES(?,?,?,?) ON CONFLICT(profile,pack) DO UPDATE SET item=excluded.item,skill=excluded.skill",
    profile,
    pack,
    item,
    skill,
  );
}
export type Attempt = {
  id: string;
  profile: string;
  pack: string;
  item: string;
  skill: string;
  correct: number;
  at: number;
  day: string;
  seconds: number;
};
export function save(db: DB, a: Attempt) {
  db.withTransactionSync(() => {
    const { id, profile, pack, item, skill, correct, at, day, seconds } = a;
    const inserted = db.runSync(
      "INSERT INTO exercise_attempts VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING",
      id,
      profile,
      pack,
      item,
      skill,
      correct,
      at,
      day,
      seconds,
    );
    if (inserted.changes && correct)
      db.runSync(
        "DELETE FROM resume WHERE profile=? AND pack=? AND item=? AND skill=?",
        profile,
        pack,
        item,
        skill,
      );
    if (inserted.changes && correct)
      db.runSync(
        "INSERT INTO reward_events VALUES(?,?,?,?,?,?) ON CONFLICT(profile,pack,item,skill) DO NOTHING",
        id,
        profile,
        pack,
        item,
        skill,
        skill === "spell" ? 20 : 10,
      );
  });
}
