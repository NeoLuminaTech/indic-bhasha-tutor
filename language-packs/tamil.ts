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
          .object({
            glyph: text,
            latin: text,
            picture: text,
            meaning: text,
            word: text,
            tiles: z.array(text).min(2),
          })
          .strict()
          .refine(
            (l) =>
              l.tiles.join("") === l.word &&
              l.tiles[0] === l.glyph &&
              l.tiles.every((t) => !/^\p{M}/u.test(t)),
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
  ["அ", "a", "👩‍👧", "Mother", "அம்மா", "அ ம் மா"],
  ["ஆ", "ā", "🐐", "Goat", "ஆடு", "ஆ டு"],
  ["இ", "i", "🍃", "Leaf", "இலை", "இ லை"],
  ["ஈ", "ī", "🤲", "Generosity", "ஈகை", "ஈ கை"],
  ["உ", "u", "👕", "Clothing", "உடை", "உ டை"],
  ["ஊ", "ū", "🪡", "Needle", "ஊசி", "ஊ சி"],
  ["எ", "e", "🐀", "Rat", "எலி", "எ லி"],
  ["ஏ", "ē", "🪜", "Ladder", "ஏணி", "ஏ ணி"],
  ["ஐ", "ai", "5️⃣", "Five", "ஐந்து", "ஐ ந் து"],
  ["ஒ", "o", "🐪", "Camel", "ஒட்டகம்", "ஒ ட் ட க ம்"],
  ["ஓ", "ō", "🚤", "Boat", "ஓடம்", "ஓ ட ம்"],
  ["ஔ", "au", "📜", "Tamil poet", "ஔவையார்", "ஔ வை யா ர்"],
];
export const tamil = schema.parse({
  locale: "ta-IN",
  script: "Tamil",
  version: 1,
  reviewed: false,
  lessons: vowels.map(([glyph, latin, picture, meaning, word, tiles]) => ({
    glyph,
    latin,
    picture,
    meaning,
    word,
    tiles: tiles.split(" "),
  })),
});
