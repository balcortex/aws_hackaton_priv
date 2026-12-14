import { expect, it } from "vitest";
import { offer, valid, useTurn } from "./explore";
import { numberArt, roomArt } from "./room-art";
import { matchPhrase, matchWord } from "./voice";
import catalog from "./room-questions.json";

it("rotates openings and avoids the previous subject set and palette across cycles", () => {
  let previous = "",
    palette: string[] = [];
  const last: Record<string, string[]> = { animals: [], fruits: [] };
  for (let cycle = 0; cycle < 20; cycle++) {
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const pool = offer();
      const kind = pool.kinds.at(-1)!;
      expect(kind).not.toBe(previous);
      seen.add(kind);
      previous = kind;
      const group = ["like", "fruit"].includes(kind) ? "fruits" : "animals";
      const plan = {
        kind,
        item: pool[group][0],
        color: pool.colors[0],
        count: 3,
        motion: "hop" as const,
        mood: "happy" as const,
        style: "playful" as const,
      };
      expect(valid(pool, plan)).toBe(true);
      expect(valid(pool, { ...plan, count: 6 })).toBe(false);
      expect(valid(pool, { ...plan, mood: "angry" })).toBe(false);
      expect(valid(pool, { ...plan, text: "untrusted" })).toBe(false);
      const result = useTurn(pool, plan);
      expect(new Set([...last[group], ...result.items]).size).toBe(
        last[group].length + 3,
      );
      expect(new Set([...palette, ...result.palette]).size).toBe(
        palette.length + 3,
      );
      palette = result.palette;
      last[group] = result.items;
    }
    expect(seen).toEqual(new Set(catalog.kinds));
  }
});

it("provides paintable flat cartoon SVG art for every room animal and fruit", () => {
  const ids = [...Object.keys(catalog.animals), ...Object.keys(catalog.fruits)];
  for (const id of ids) {
    expect(roomArt[id], `missing art for ${id}`).toBeTruthy();
    expect(roomArt[id], `${id} should support --paint`).toContain("var(--paint,");
  }
  for (let n = 1; n <= 5; n++) {
    expect(numberArt[n], `missing numeral for ${n}`).toBeTruthy();
  }
});

it("recognizes Spanish and English answers and flags English for celebration", () => {
  expect(matchPhrase("es azul", ["rojo", "azul", "verde"])).toEqual({
    index: 1,
    lang: "es",
    word: "azul",
  });
  expect(matchPhrase("blue", ["rojo", "azul", "verde"])).toEqual({
    index: 1,
    lang: "en",
    word: "blue",
  });
  expect(matchPhrase("blu", ["rojo", "azul", "verde"])).toEqual({
    index: 1,
    lang: "en",
    word: "blue",
  });
  expect(matchPhrase("five", ["Uno", "Dos", "Tres", "Cuatro", "Cinco"])).toEqual({
    index: 4,
    lang: "en",
    word: "five",
  });
  expect(matchWord("3", 1, ["Uno", "Dos", "Tres", "Cuatro", "Cinco"])).toEqual({
    index: 2,
    lang: "es",
    word: "tres",
  });
  expect(matchPhrase("yes", ["Sí", "No"])).toEqual({
    index: 0,
    lang: "en",
    word: "yes",
  });
  expect(matchPhrase("cat", [])).toEqual({
    id: "cat",
    lang: "en",
    word: "cat",
  });
  expect(matchPhrase("cat", ["perro", "gato", "conejo"])).toEqual({
    index: 1,
    lang: "en",
    word: "cat",
  });
});
