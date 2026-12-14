import { expect, test } from "@playwright/test";

test("Memorama can be matched and replayed with pictures alone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Math.random = () => 0.999;
  });
  await page.goto("/");
  await page.locator(".welcome .pet").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Silenciar" }).click();
  await page.getByRole("button", { name: "Memorama" }).click();
  const cards = page.locator(".memory-card");
  await expect(cards).toHaveCount(4);
  await expect(page.locator(".memory-card").last()).toBeInViewport();
  await cards.nth(0).click();
  await cards.nth(3).click();
  await expect(page.locator(".memory-card.revealed")).toHaveCount(0);
  await cards.nth(0).click();
  await cards.nth(1).click();
  await expect(page.locator(".memory-card.matched")).toHaveCount(2);
  await cards.nth(2).click();
  await cards.nth(3).click();
  const again = page.getByRole("button", { name: "Jugar otra vez" });
  await expect(again).toBeVisible();
  await again.click();
  await expect(page.locator(".memory-card.revealed")).toHaveCount(0);
  await page.getByRole("button", { name: "Inicio" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Memorama" })).toBeVisible();
});

test("eligible progress can unlock three pairs and English playback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window.speechSynthesis, "getVoices", {
      value: () => [],
    });
  });
  await page.route("**/v1/episodes/memory-plan", (route) =>
    route.fulfill({ json: { pairs: 3 } }),
  );
  await page.goto("/");
  await page.locator(".welcome .pet").waitFor();
  await page.keyboard.press("Escape");
  for (const id of [
    "breakfast",
    "tray",
    "apple",
    "banana",
    "milk",
    "apple",
    "banana",
  ]) {
    await page.locator(`[data-action="${id}"]`).first().click();
  }
  await page.getByRole("button", { name: "Inicio" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Memorama" }).click();
  const cards = page.locator(".memory-card");
  await expect(cards).toHaveCount(6);
  const clip = page.waitForRequest((request) =>
    /\/assets\/discover-(apple|banana|milk)-/.test(request.url()),
  );
  await cards.nth(1).click();
  await clip;
  await expect(cards.nth(1)).toHaveAttribute("lang", "en-US");
  await expect(page.locator("body")).toHaveClass(/talk/);
  await page.getByRole("button", { name: "Inicio" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("body")).not.toHaveClass(/talk/);
  await expect(
    page.getByRole("button", { name: "Continuar el desayuno" }),
  ).toBeVisible();
});
