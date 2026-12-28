import { useState, useRef, useEffect } from "react";
import { randomUUID } from "expo-crypto";
import type { initialPack } from "../language-packs";
import { AppState } from "react-native";
import { Action, Label, Card } from "./ui";
import { shuffle } from "./engine";
export type Skill = "spell" | "recognize" | "meaning";
export function Quiz({
  lessons,
  index,
  skill,
  record,
  finish,
}: {
  lessons: typeof initialPack.lessons;
  index: number;
  skill: Skill;
  record: (id: string, ok: boolean, seconds: number) => void;
  finish: () => void;
}) {
  const l = lessons[index];
  const spelling = skill === "spell";
  const letter = skill === "recognize";
  const format = (x: typeof l) => (letter ? x.glyph : x.meaning);
  const [choices] = useState(() =>
    spelling
      ? shuffle(l.tiles)
      : shuffle([
          format(l),
          ...shuffle(lessons.filter((x) => x !== l))
            .slice(0, 3)
            .map(format),
        ]),
  );
  const [used, pick] = useState<number[]>([]);
  const [result, mark] = useState<boolean>();
  const [error, fail] = useState(false);
  const pending = useRef(false);
  const start = useRef(Date.now());
  const elapsed = useRef(0);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active" && start.current) {
        elapsed.current += Date.now() - start.current;
        start.current = 0;
      }
      if (state === "active" && !start.current) start.current = Date.now();
    });
    return () => sub.remove();
  }, []);
  const [id, reset] = useState(randomUUID);
  const answer = used.map((i) => choices[i]).join("");
  function check(value: string) {
    if (pending.current) return;
    pending.current = true;
    const ok = value.normalize("NFC") === (spelling ? l.word : format(l));
    try {
      record(
        id,
        ok,
        Math.max(
          0,
          Math.min(
            300,
            Math.round(
              (elapsed.current +
                (start.current ? Date.now() - start.current : 0)) /
                1000,
            ),
          ),
        ),
      );
      mark(ok);
      fail(false);
    } catch {
      pending.current = false;
      fail(true);
    }
  }
  return (
    <Card>
      <Label size={24}>
        {spelling
          ? "Build the word"
          : letter
            ? "Find the vowel"
            : "Match the meaning"}
      </Label>
      <Label center size={42}>
        {spelling ? l.picture : letter ? l.latin : l.word}
      </Label>
      {spelling && (
        <>
          <Label center>{l.meaning} · Tap in order</Label>
          <Label center size={30}>
            {answer || "…"}
          </Label>
        </>
      )}
      {error && <Label>Could not save. Try again.</Label>}
      {result === undefined ? (
        <>
          {choices.map((v, i) =>
            used.includes(i) ? null : (
              <Action
                key={i}
                title={v}
                go={() => (spelling ? pick([...used, i]) : check(v))}
              />
            ),
          )}
          {spelling && used.length > 0 && (
            <Action title="Undo" go={() => pick(used.slice(0, -1))} />
          )}
          {spelling && used.length === choices.length && (
            <Action title="Check spelling" primary go={() => check(answer)} />
          )}
        </>
      ) : (
        <>
          <Label center>
            {result ? "✓ Well done!" : "Study the answer and try again."}
          </Label>
          <Label center size={26}>
            {l.glyph} · {l.latin} · {l.word} · {l.meaning}
          </Label>
          <Action
            primary
            title={result ? "Done" : "Try again"}
            go={() => {
              if (result) return finish();
              pending.current = false;
              pick([]);
              mark(undefined);
              reset(randomUUID());
              elapsed.current = 0;
              start.current = Date.now();
            }}
          />
        </>
      )}
    </Card>
  );
}
