import { expect, test } from "vitest";
import { poseAt } from "./performance";
import timing from "./clips/timing.json";

test("speech follows the clip position, including silent gaps and replay", () => {
  const key = "discover-apple";
  const track = timing[key];
  const word = track.words.at(-1)!;
  expect(poseAt(key, word).onset).toBe(word);
  expect(poseAt(key, word - 1)).toEqual({ onset: -1, mouth: "closed" });
  expect(poseAt(key, 0)).toEqual({ onset: -1, mouth: "closed" });
  expect(poseAt(key, track.words[0]).onset).toBe(track.words[0]);
});

test("all clips have matching word and mouth timing", () => {
  for (const track of Object.values(timing)) {
    expect(track.words.at(-1)).toBeLessThanOrEqual(
      Number(track.visemes.at(-1)![0]),
    );
    expect(track.visemes.map(([time]) => time)).toEqual(
      track.visemes.map(([time]) => time).sort((a, b) => Number(a) - Number(b)),
    );
  }
});
