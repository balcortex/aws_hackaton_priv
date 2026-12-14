import catalog from "../apps/game/room-questions.json" with { type: "json" };
import { expect, test, type Page } from "@playwright/test";

async function mockSpeech(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: class extends EventTarget {
        constructor(public text: string) {
          super();
        }
      },
    });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        cancel() {},
        getVoices: () => [{ lang: "es-MX" }, { lang: "en-US" }],
        speak(utterance: SpeechSynthesisUtterance) {
          if (utterance.lang === "en-US")
            document.body.dataset.english = utterance.text;
          document.body.dataset.spoken = utterance.lang + " " + utterance.text;
          queueMicrotask(() =>
            utterance.onend?.call(
              utterance,
              new Event("end") as SpeechSynthesisEvent,
            ),
          );
        },
      },
    });
  });
}

test("Pipo greets on a clear stage and varies every opening", async ({
  page,
}, info) => {
  await mockSpeech(page);
  const seen: string[] = [];
  await page.route("**/v1/room/question", (route) => {
    const pool = route.request().postDataJSON();
    const kind = pool.kinds[0];
    seen.push(kind);
    const item = ["like", "fruit"].includes(kind)
      ? pool.fruits[0]
      : pool.animals[0];
    return route.fulfill({
      json: {
        kind,
        item,
        color: pool.colors[0],
        count: 4,
        motion: "hop",
        mood: kind === "wonder" ? "surprised" : "happy",
        style: "playful",
      },
    });
  });
  await page.goto("/");
  const pipo = page.locator(".pet");
  const body = page.locator("body");
  await expect(body).toHaveAttribute("data-spoken", /Soy Pipo/);
  await expect(page.locator(".conversation")).toBeHidden();
  await expect(page.locator(".extras,.rug-toys,.room-object,.logo")).toHaveCount(0);
  await page.screenshot({
    path: info.outputPath("idle.png"),
    animations: "disabled",
  });
  for (let i = 0; i < 6; i++) {
    await pipo.click();
    await expect(page.locator(".conversation")).toBeVisible();
    const kind = seen[i];
    if (i === 0) {
      expect(kind).toBe("animal");
      await expect(body).toHaveAttribute("data-spoken", /animal favorito/);
      await expect(page.locator(".room-answer svg")).toHaveCount(3);
    }
    if (kind === "wonder") {
      await expect(body).toHaveAttribute("data-spoken", /viste|Has visto/);
      await expect(page.locator(".pipo")).toHaveAttribute("data-mood", "surprised");
      await page.screenshot({
        path: info.outputPath("wonder.png"),
        animations: "disabled",
      });
      await page.getByRole("button", { name: "No", exact: true }).click();
      await expect(page.locator(".number-glyph")).toHaveCount(5);
      await expect(body).toHaveAttribute("data-spoken", /Cuánt[oa]s hay/);
      const shown = await page.locator(".painting svg").count();
      expect(shown).toBeGreaterThanOrEqual(1);
      expect(shown).toBeLessThanOrEqual(5);
      const wrong = shown === 1 ? 1 : 0;
      await page.locator(".room-answer").nth(wrong).click();
      await expect(page.locator(".room-answer").nth(wrong)).toHaveClass(/tried/);
      await page.locator(".room-answer").nth(shown - 1).click();
      await expect(page.locator(".painting svg")).toHaveCount(shown);
      await expect(page.locator(".room-answer")).toHaveCount(0);
    }
    if (kind === "like") {
      await expect(body).toHaveAttribute("data-spoken", /te gustan/i);
      await page.getByRole("button", { name: "No", exact: true }).click();
      await expect(page.locator(".room-answer svg")).toHaveCount(2);
    }
  }
  expect(new Set(seen)).toEqual(new Set(catalog.kinds));
});
test("reject untrusted replies and keep the full conversation playable silently", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await mockSpeech(page);
  await page.route("**/v1/room/question", (route) =>
    route.fulfill({
      json: {
        kind: "animal",
        item: "untrusted",
        color: "red",
        motion: "jump",
        text: "Untrusted",
      },
    }),
  );
  await page.goto("/");
  await page.locator(".pet").click();
  const choice = page.locator(".room-answer");
  await expect(choice).toHaveCount(3);
  await choice.first().click();
  await expect(page.locator(".painting svg")).not.toHaveCount(0);
  await page.screenshot({ path: info.outputPath("silent.png") });
  for (let i = 0; i < 2; i++) {
    if ((await page.locator(".number-glyph").count()) === 5) {
      const shown = await page.locator(".painting svg").count();
      await choice.nth(shown - 1).click();
    } else {
      await choice.last().click();
    }
  }
  await expect(page.locator(".room-answer")).toHaveCount(0);
  await expect(page.locator(".painting svg")).not.toHaveCount(0);
  await expect(page.locator(".conversation")).not.toContainText("Untrusted");
});
test("changing conversations cancels late answers", async ({ page }) => {
  await mockSpeech(page);
  let calls = 0;
  await page.route("**/v1/room/question", async (route) => {
    const pool = route.request().postDataJSON();
    const first = ++calls === 1;
    if (first) await new Promise((resolve) => setTimeout(resolve, 700));
    await route.fulfill({
      json: {
        kind: "animal",
        item: pool.animals[0],
        color: pool.colors[0],
        count: 3,
        motion: first ? "sway" : "hop",
        mood: "curious",
        style: "curious",
      },
    });
  });
  await page.goto("/");
  const pipo = page.locator(".pet");
  await pipo.click();
  await expect.poll(() => calls).toBe(1);
  await pipo.click();
  await expect(page.locator(".painting")).toHaveAttribute("data-motion", "hop");
  await page.locator(".room-answer").first().click();
  await expect(page.locator(".swatch")).toHaveCount(3);
  await page.locator(".swatch").first().click();
  const shown = await page.locator(".painting svg").count();
  await page.locator(".room-answer").nth(shown - 1).click();
  const word = ["one", "two", "three", "four", "five"][shown - 1];
  await expect(page.locator("body")).toHaveAttribute(
    "data-english",
    new RegExp("^" + word + " "),
  );
  await expect(page.locator(".painting svg")).toHaveCount(shown);
});
