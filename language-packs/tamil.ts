import { z } from "zod";
const text = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .transform((s) => s.normalize("NFC"));
export const schema = z
  .object({
    locale: z.string().regex(/^[a-z]{2}-IN$/),
    script: text,
    version: z.number().int().positive(),
    reviewed: z.literal(false),
    lessons: z
      .array(
        z
          .discriminatedUnion("kind", [
            z
              .object({
                kind: z.literal("word"),
                group: text,
                glyph: text,
                latin: text,
                picture: text,
                meaning: text,
                word: text,
                tiles: z.array(text).min(2),
              })
              .strict(),
            z
              .object({
                kind: z.literal("compound"),
                group: text,
                glyph: text,
                latin: text,
                parts: z.tuple([text, text]),
              })
              .strict(),
          ])
          .refine(
            (l) =>
              l.kind === "compound" ||
              (l.tiles.join("") === l.word &&
                l.tiles.includes(l.glyph) &&
                l.tiles.every((t) => !/^\p{M}/u.test(t))),
          ),
      )
      .min(3)
      .max(500),
  })
  .strict()
  .refine(
    (p) => new Set(p.lessons.map((l) => l.glyph)).size === p.lessons.length,
  );
const vowels = [
  ["அ", "a", "👩‍👧", "Mother", "அ ம் மா"],
  ["ஆ", "ā", "🐐", "Goat", "ஆ டு"],
  ["இ", "i", "🍃", "Leaf", "இ லை"],
  ["ஈ", "ī", "🤲", "Generosity", "ஈ கை"],
  ["உ", "u", "👕", "Clothing", "உ டை"],
  ["ஊ", "ū", "🪡", "Needle", "ஊ சி"],
  ["எ", "e", "🐀", "Rat", "எ லி"],
  ["ஏ", "ē", "🪜", "Ladder", "ஏ ணி"],
  ["ஐ", "ai", "5️⃣", "Five", "ஐ ந் து"],
  ["ஒ", "o", "🐪", "Camel", "ஒ ட் ட க ம்"],
  ["ஓ", "ō", "🚤", "Boat", "ஓ ட ம்"],
  ["ஔ", "au", "📜", "Tamil poet", "ஔ வை யா ர்"],
];
const consonants = [
  ["க்", "k", "🌸", "Flowers", "பூ க் க ள்"],
  ["ங்", "ṅ", "🐚", "Conch", "ச ங் கு"],
  ["ச்", "c", "🌳", "Green", "ப ச் சை"],
  ["ஞ்", "ñ", "🟡", "Yellow", "ம ஞ் ச ள்"],
  ["ட்", "ṭ", "🪁", "Kite", "ப ட் ட ம்"],
  ["ண்", "ṇ", "👁️", "Eye", "க ண்"],
  ["த்", "t", "📖", "Book", "பு த் த க ம்"],
  ["ந்", "n", "⚽", "Ball", "ப ந் து"],
  ["ப்", "p", "🧂", "Salt", "உ ப் பு"],
  ["ம்", "m", "🌳", "Tree", "ம ர ம்"],
  ["ய்", "y", "🐕", "Dog", "நா ய்"],
  ["ர்", "r", "💧", "Water", "நீ ர்"],
  ["ல்", "l", "🪨", "Stone", "க ல்"],
  ["வ்", "v", "🔴", "Mars", "செ வ் வா ய்"],
  ["ழ்", "ḻ", "📚", "Tamil", "த மி ழ்"],
  ["ள்", "ḷ", "🌵", "Thorn", "மு ள்"],
  ["ற்", "ṟ", "💨", "Wind", "கா ற் று"],
  ["ன்", "ṉ", "🐟", "Fish", "மீ ன்"],
];
const signs = ["", "ா", "ி", "ீ", "ு", "ூ", "ெ", "ே", "ை", "ொ", "ோ", "ௌ"];
function examples(group: string, rows: string[][]) {
  return rows.map(([glyph, latin, picture, meaning, tiles]) => ({
    kind: "word",
    group,
    glyph,
    latin,
    picture,
    meaning,
    word: tiles.replaceAll(" ", ""),
    tiles: tiles.split(" "),
  }));
}
export const tamil = schema.parse({
  locale: "ta-IN",
  script: "Tamil",
  version: 1,
  reviewed: false,
  lessons: [
    ...examples("Vowels · உயிர்", vowels),
    ...examples("Consonants · மெய்", consonants),
    ...examples("Aytham · ஆய்தம்", [["ஃ", "āytam", "⚙️", "Steel", "எ ஃ கு"]]),
    ...consonants.flatMap(([base, sound]) =>
      vowels.map(([vowel, latin], i) => ({
        kind: "compound",
        group: base + " · உயிர்மெய்",
        glyph: base.slice(0, -1) + signs[i],
        latin: sound + latin,
        parts: [base, vowel],
      })),
    ),
  ],
});
