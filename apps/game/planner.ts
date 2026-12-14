import type { components } from "./api";
import {
  allowedFeedLevels,
  food,
  localFeedLevel,
  type FeedLevel,
  type Food,
  type Profile,
} from "./state";

function progressForPlanner(
  p: Profile,
): components["schemas"]["PracticeRequest"] {
  const progressFor = (word: Food) => {
    const evidence = p.results[word]?.evidence;
    return {
      independent: Math.min(3, evidence?.independent ?? 0),
      support: Math.min(3, (evidence?.assisted ?? 0) + (evidence?.misses ?? 0)),
    };
  };
  return {
    apple: progressFor("apple"),
    banana: progressFor("banana"),
    milk: progressFor("milk"),
  };
}

export async function memoryPairs(
  p: Profile,
  signal: AbortSignal,
): Promise<2 | 3> {
  const progress = progressForPlanner(p);
  if (food.filter((word) => progress[word].independent > 0).length < 2)
    return 2;
  try {
    const response = await fetch("/v1/episodes/memory-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(progress),
      signal: AbortSignal.any([signal, AbortSignal.timeout(3000)]),
    });
    if (!response.ok) return 2;
    const plan = await response.json();
    if (plan && Object.keys(plan).length === 1 && plan.pairs === 3) return 3;
  } catch {
    // Two pairs are ready locally even when planning is unavailable.
  }
  return 2;
}

export function prepareFind(p: Profile) {
  const progress = progressForPlanner(p);
  const floor = Math.min(...food.map((word) => progress[word].independent));
  const eligible = food.filter((word) => progress[word].independent === floor);
  let first =
    eligible.find((word) => progress[word].support > 0) ?? eligible[0];
  const controller = new AbortController();
  if (
    food.some((word) => progress[word].independent || progress[word].support)
  ) {
    void fetch("/v1/episodes/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(progress),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(3000)]),
    })
      .then(async (response) => {
        if (!response.ok) return;
        const plan = await response.json();
        if (
          plan &&
          Object.keys(plan).length === 1 &&
          eligible.includes(plan.first)
        ) {
          first = plan.first;
        }
      })
      .catch(() => {});
  }
  return {
    cancel: () => controller.abort(),
    take: () => {
      controller.abort();
      return [first, ...food.filter((word) => word !== first)];
    },
  };
}

export function prepareFeed(p: Profile) {
  const progress = progressForPlanner(p);
  let levels: Record<Food, FeedLevel> = {
    apple: localFeedLevel(p, "apple"),
    banana: localFeedLevel(p, "banana"),
    milk: localFeedLevel(p, "milk"),
  };
  const controller = new AbortController();
  // When every word is a beginner word, there is only one valid plan.
  if (food.some((word) => progress[word].independent > 0)) {
    void fetch("/v1/episodes/feed-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(progress),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(3000)]),
    })
      .then(async (response) => {
        if (!response.ok) return;
        const plan = await response.json();
        if (
          plan &&
          Object.keys(plan).length === food.length &&
          food.every((word) =>
            allowedFeedLevels(progress[word].independent).includes(plan[word]),
          )
        )
          levels = { apple: plan.apple, banana: plan.banana, milk: plan.milk };
      })
      .catch(() => {});
  }
  return {
    cancel: () => controller.abort(),
    take: () => {
      controller.abort();
      return levels;
    },
  };
}
