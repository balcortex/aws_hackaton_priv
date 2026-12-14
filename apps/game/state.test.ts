import "fake-indexeddb/auto";
import { promptFor } from "./lines";
import { beforeEach, expect, it, vi } from "vitest";
import {
  attempt,
  award,
  clear,
  empty,
  food,
  fresh,
  load,
  options,
  resolveTrial,
  save,
  serve,
  stopped,
  target,
} from "./state";

beforeEach(async () => {
  await clear();
});
it("creates valid session and trial IDs over ordinary Wi-Fi HTTP", () => {
  vi.stubGlobal("crypto", {
    getRandomValues: crypto.getRandomValues.bind(crypto),
  });
  try {
    const p = fresh();
    options(p, "apple");
    for (const id of [p.session, p.trial])
      expect(id).toMatch(
        /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
      );
    expect(p.trial).not.toEqual(p.session);
  } finally {
    vi.unstubAllGlobals();
  }
});
it("persists the chosen path and serves each item once", async () => {
  const p = fresh();
  serve(p, "milk");
  await save(p);
  const copy = await load();
  expect(target(copy)).toEqual("milk");
  expect(copy.order.slice().sort()).toEqual(food);
  for (const id of copy.order) {
    expect(copy.options).toContain(id);
    const request = attempt(copy, id);
    resolveTrial(copy, request, empty());
    const position = copy.position;
    resolveTrial(copy, request, empty());
    expect(copy.position).toEqual(position);
  }
  expect(copy.scene).toBe("repeat");
});
it("does not count an answer after a miss or hint as independent", () => {
  const p = fresh();
  p.scene = "find";
  p.order = [...food];
  options(p, "apple");
  expect(attempt(p, "apple").helped).toBe(false);
  resolveTrial(p, attempt(p, "banana"), empty());
  expect(attempt(p, "apple").helped).toBe(true);
  options(p, "apple");
  p.hint = 1;
  expect(attempt(p, "apple").helped).toBe(true);
});
it("grants one gift per completion across reloads", async () => {
  const p = fresh();
  p.scene = "gift";
  award(p, "train");
  await save(p);
  const copy = await load();
  award(copy, "bear");
  expect(copy.gifts).toEqual(["train"]);
  expect(copy.episodes).toEqual(1);
});

it("keeps the chosen first food and approved difficulty across reloads", async () => {
  const p = fresh();
  serve(p, "milk", { milk: "two", apple: "english", banana: "three" });
  await save(p);
  const restored = await load();
  expect(target(restored)).toBe("milk");
  expect(restored.options).toHaveLength(2);
  expect(promptFor(restored)).toBe("feed-milk");
  resolveTrial(restored, attempt(restored, "milk"), empty());
  expect(restored.options).toHaveLength(3);
  expect(promptFor(restored)).toBe("en-feed-apple");
  restored.hint = 3;
  expect(promptFor(restored)).toBe("show-apple");
});
it("defaults to a 15 minute session and a 30 minute day", () => {
  const p = fresh();
  expect(stopped(p)).toBe(false);
  p.active = 900;
  expect(stopped(p)).toBe(true);
  p.active = 0;
  p.total = 1800;
  expect(stopped(p)).toBe(true);
  p.daily = 0;
  expect(stopped(p)).toBe(false);
});
