import type { Attempt } from "./db";
export function localDay(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
export function streak(history: Attempt[], date = new Date()) {
  const days = new Set(history.map((a) => a.day));
  const d = new Date(date);
  if (!days.has(localDay(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(localDay(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
export function mastery(
  rows: Attempt[],
  item: string,
  skill: string,
  now = Date.now(),
) {
  let count = 0,
    last = 0,
    errors = 0;
  for (const a of rows)
    if (a.item === item && a.skill === skill) {
      last = a.at;
      if (a.correct) count++;
      else {
        count = 0;
        errors++;
      }
    }
  const due =
    last +
    [60000, 3600000, 86400000, 259200000, 604800000, 2592000000][
      Math.min(count, 5)
    ];
  return {
    count,
    errors,
    due,
    state: !last
      ? "Not started"
      : due <= now
        ? "Revision due"
        : [
            "Introduced",
            "Learning",
            "Practicing",
            "Proficient",
            "Proficient",
            "Mastered",
          ][Math.min(count, 5)],
  };
}
export function shuffle<T>(values: T[]) {
  const copy = values.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export const criteria = { recognize: 2, meaning: 1, spell: 1 } as const;
export function journey(rows: Attempt[], glyphs: string[], now = Date.now()) {
  const byItem = new Map<string, Attempt[]>();
  for (const row of rows) {
    const history = byItem.get(row.item);
    if (history) history.push(row);
    else byItem.set(row.item, [row]);
  }
  const steps = glyphs.map((item, i) => {
    const skills = (Object.keys(criteria) as (keyof typeof criteria)[]).map(
      (skill) => ({
        i,
        skill,
        ...mastery(byItem.get(item) ?? [], item, skill, now),
      }),
    );
    return { i, skills, next: skills.find((s) => s.count < criteria[s.skill]) };
  });
  const review = steps
    .flatMap((s) => s.skills)
    .filter((s) => s.state === "Revision due")
    .sort((a, b) => b.errors - a.errors || a.due - b.due);
  return {
    steps,
    review,
    completed: steps.filter((s) => !s.next).length,
    recommended: review[0] ?? steps.find((s) => s.next)?.next,
  };
}
