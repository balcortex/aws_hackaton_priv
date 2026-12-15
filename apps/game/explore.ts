import catalog from "./room-questions.json";

export const nouns: Record<string, string[]> = {
  ...catalog.animals,
  ...catalog.fruits,
};
export const colors: Record<string, string[]> = catalog.colors;
export const animals = Object.keys(catalog.animals);
const fruits = Object.keys(catalog.fruits);
type Pool = {
  kinds: string[];
  animals: string[];
  fruits: string[];
  colors: string[];
};
export type Mood = "happy" | "curious" | "surprised" | "encouraging";
export type Style = "playful" | "curious" | "gentle";
export type Turn = {
  kind: string;
  item: string;
  color: string;
  count: number;
  motion: "hop" | "sway";
  mood: Mood;
  style: Style;
};

export function shuffled<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Only the game content that was offered is tracked. Never send the child's answers.
class Rotation {
  private remaining: string[] = [];
  private last: string[] = [];
  constructor(private all: string[]) {}
  options(size: number) {
    if (this.remaining.length < size) {
      const extra = shuffled(
        this.all.filter(
          (id) => !this.remaining.includes(id) && !this.last.includes(id),
        ),
      );
      this.remaining.push(...extra);
      // At the cycle boundary keep the last opening outside the first five options.
      if (size === 1) this.remaining.push(...this.last);
    }
    return this.remaining.slice(0, 5);
  }
  used(ids: string[]) {
    this.remaining = this.remaining.filter((id) => !ids.includes(id));
    this.last = ids;
  }
}

const kinds = new Rotation(catalog.kinds);
const pets = new Rotation(animals);
const food = new Rotation(fruits);
const paints = new Rotation(Object.keys(colors));
let first = true;
export function offer(): Pool {
  const available = kinds.options(1);
  return {
    kinds: first ? ["animal"] : available,
    animals: pets.options(3),
    fruits: food.options(3),
    colors: paints.options(3),
  };
}
function eligible(pool: Pool, kind: string) {
  if (kind === "animal" || kind === "wonder") return pool.animals;
  if (kind === "fruit" || kind === "like") return pool.fruits;
  return [...pool.animals, ...pool.fruits];
}
export function valid(pool: Pool, data: unknown): data is Turn {
  if (!data || typeof data !== "object" || Object.keys(data).length !== 7)
    return false;
  const p = data as Turn;
  return (
    pool.kinds.includes(p.kind) &&
    eligible(pool, p.kind).includes(p.item) &&
    pool.colors.includes(p.color) &&
    Number.isInteger(p.count) &&
    p.count >= 1 &&
    p.count <= 5 &&
    ["hop", "sway"].includes(p.motion) &&
    catalog.moods.includes(p.mood) &&
    catalog.styles.includes(p.style)
  );
}
export async function select(pool: Pool, signal: AbortSignal): Promise<Turn> {
  try {
    const apiBase = (import.meta.env.VITE_API_BASE ?? "").replace(/\/$/, "");
    const response = await fetch(`${apiBase}/v1/room/question`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pool),
      signal,
    });
    if (response.ok) {
      const result = await response.json();
      if (valid(pool, result)) return result;
    }
  } catch {
    /* The caller discards cancelled rounds. */
  }
  const kind = pool.kinds[0];
  return {
    kind,
    item: shuffled(eligible(pool, kind))[0],
    color: pool.colors[0],
    count: 1 + Math.floor(Math.random() * 5),
    motion: Math.random() < 0.5 ? "hop" : "sway",
    mood: shuffled(catalog.moods as Mood[])[0],
    style: shuffled(catalog.styles as Style[])[0],
  };
}
export function useTurn(pool: Pool, turn: Turn) {
  first = false;
  kinds.used([turn.kind]);
  const animal = pool.animals.includes(turn.item);
  const items = [
    turn.item,
    ...(animal ? pool.animals : pool.fruits).filter((id) => id !== turn.item),
  ].slice(0, 3);
  const palette = [
    turn.color,
    ...pool.colors.filter((id) => id !== turn.color),
  ].slice(0, 3);
  (animal ? pets : food).used(items);
  paints.used(palette);
  return { items: shuffled(items), palette: shuffled(palette) };
}
