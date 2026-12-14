import { openDB } from "idb";
import type { components } from "./api";

export type Trial = components["schemas"]["Trial"];
export type Result = components["schemas"]["Result"];
export type Food = Trial["target"];
export type FeedLevel = "two" | "three" | "english";
export type Gift = "bear" | "train" | "balloon";
export type Scene =
  | "home"
  | "wake"
  | "discover"
  | "find"
  | "branch"
  | "feed"
  | "repeat"
  | "gift"
  | "finish";
export type Profile = {
  scene: Scene;
  session: string;
  day: string;
  active: number;
  total: number;
  limit: number;
  daily: number;
  savedAt: number;
  muted: boolean;
  captions?: boolean;
  gifts: Gift[];
  episodes: number;
  results: Partial<Record<Food, Result>>;
  order: Food[];
  position: number;
  options: Food[];
  feedLevels?: Record<Food, FeedLevel>;
  trial: string;
  errors: number;
  hint: number;
  revision: number;
  pending?: Trial;
};
export const food: Food[] = ["apple", "banana", "milk"];
export const gifts: Gift[] = ["balloon", "bear", "train"];

// A phone opening the preview over LAN HTTP may only expose getRandomValues.
export function newId(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

export function today() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const empty = (): Result => ({
  state: "introduced",
  evidence: { independent: 0, assisted: 0, misses: 0, interval: 0 },
});
export function fresh(): Profile {
  return {
    scene: "home",
    session: newId(),
    day: today(),
    active: 0,
    total: 0,
    limit: 15,
    daily: 30,
    muted: false,
    captions: false,
    savedAt: Date.now(),
    gifts: [],
    episodes: 0,
    results: {},
    order: [],
    position: 0,
    options: [],
    trial: "",
    errors: 0,
    hint: 0,
    revision: 0,
  };
}
export function refreshDay(p: Profile) {
  if (p.day !== today()) {
    p.total = 0;
    p.day = today();
    newSession(p);
  }
}
export function newSession(p: Profile) {
  p.session = newId();
  p.active = 0;
}
export function stopped(p: Profile) {
  return (
    (p.limit > 0 && p.active >= p.limit * 60) ||
    (p.daily > 0 && p.total >= p.daily * 60)
  );
}

export function allowedFeedLevels(independent: number): FeedLevel[] {
  if (independent >= 3) return ["two", "three", "english"];
  return independent > 0 ? ["two", "three"] : ["two"];
}

export function localFeedLevel(p: Profile, word: Food): FeedLevel {
  const evidence = p.results[word]?.evidence;
  const independent = evidence?.independent ?? 0;
  const allowed = allowedFeedLevels(independent);
  return (evidence?.assisted ?? 0) + (evidence?.misses ?? 0) > independent
    ? "two"
    : allowed[allowed.length - 1];
}

export function feedLevel(p: Profile, word: Food): FeedLevel {
  return p.feedLevels?.[word] ?? localFeedLevel(p, word);
}

export function options(p: Profile, target: Food) {
  const choices = [...food.filter((id) => id !== target)];
  const count =
    p.scene === "feed"
      ? feedLevel(p, target) === "two"
        ? 2
        : 3
      : (p.results[target]?.evidence.independent ?? 0) > 0
        ? 3
        : 2;
  if (count === 2) choices.splice(Math.floor(Math.random() * 2), 1);
  choices.splice(Math.floor(Math.random() * count), 0, target);
  p.trial = newId();
  p.options = choices;
  p.errors = 0;
  p.hint = 0;
}
export function serve(
  p: Profile,
  first: Food,
  levels?: Record<Food, FeedLevel>,
) {
  p.scene = "feed";
  p.feedLevels = levels;
  p.order =
    first === "milk"
      ? ["milk", "apple", "banana"]
      : ["banana", "apple", "milk"];
  p.position = 0;
  options(p, first);
}
export function target(p: Profile): Food {
  return p.order[p.position];
}
export function attempt(p: Profile, choice: Food): Trial {
  const id = target(p);
  return {
    trial: p.trial,
    session: p.session,
    day: p.day,
    activity: p.scene === "find" ? "find" : "feed",
    target: id,
    choice,
    helped: p.errors > 0 || p.hint > 0,
    previous: p.results[id]?.evidence ?? empty().evidence,
  };
}
export function resolveTrial(p: Profile, request: Trial, result: Result) {
  if (request.trial !== p.trial) return;
  p.results[request.target] = result;
  delete p.pending;
  p.trial = newId();
  if (request.choice !== request.target) {
    p.errors++;
    p.hint = Math.max(p.errors, p.hint);
    if (p.errors >= 2 && p.options.length > 2)
      p.options = p.options.filter((id) => id !== request.choice);
    if (p.errors < 4) return;
  }
  if (p.scene === "find") {
    if (++p.position < p.order.length) options(p, target(p));
    else p.scene = "branch";
  } else if (++p.position < p.order.length) {
    options(p, target(p));
  } else {
    p.scene = "repeat";
  }
}
export function award(p: Profile, id: Gift) {
  if (p.scene !== "gift") return;
  p.episodes++;
  p.gifts = [id, ...p.gifts.filter((g) => g !== id)];
  p.scene = "finish";
}

const database = () =>
  openDB("pipalo", 1, {
    upgrade(db) {
      db.createObjectStore("guest");
    },
  });
export async function load(): Promise<Profile> {
  const p: Profile =
    (await (await database()).get("guest", "breakfast")) ?? fresh();
  refreshDay(p);
  if (Date.now() - p.savedAt >= 30 * 60 * 1000) newSession(p);
  return p;
}
export async function save(p: Profile) {
  p.savedAt = Date.now();
  const copy = structuredClone(p);
  const tx = (await database()).transaction("guest", "readwrite");
  const current: Profile | undefined = await tx.store.get("breakfast");
  if ((current?.revision ?? 0) !== copy.revision) {
    tx.abort();
    throw Error("Stale profile");
  }
  copy.revision++;
  await tx.store.put(copy, "breakfast");
  await tx.done;
  p.revision = copy.revision;
}
export async function clear() {
  await (await database()).delete("guest", "breakfast");
}
