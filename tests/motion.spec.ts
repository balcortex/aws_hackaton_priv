import { expect, test, type Page } from "@playwright/test";

async function choose(page: Page, id: string) {
  await page.locator(`[data-action="${id}"]`).first().click();
}
async function reachMilk(page: Page) {
  await page.goto("/");
  await page.locator(".welcome .pet").waitFor();
  await page.keyboard.press("Escape");
  for (const id of [
    "sound",
    "breakfast",
    "tray",
    "apple",
    "banana",
    "milk",
    "apple",
    "banana",
    "milk",
    "milk",
  ])
    await choose(page, id);
  await expect(page.locator(".feed")).toBeVisible();
}

test("Pipo follows a tapped toy and releases it when play starts", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".welcome .pet").waitFor();
  await page.keyboard.press("Escape");
  await choose(page, "ball");
  await expect(page.locator(".tracking")).toHaveCount(1);
  await choose(page, "ball");
  await choose(page, "breakfast");
  await expect(page.locator(".wake .resting-paw")).toBeVisible();
  await expect(page.locator(".tracking,.burst")).toHaveCount(0);
  await expect(page.locator(".paw")).toBeHidden();
});

test("milk meets the muzzle, fruit gets a bite and the gift gets a celebration", async ({
  page,
}) => {
  await reachMilk(page);
  // Read geometry on the first frame of the sip, before the carton moves away.
  const gap = await page.evaluate(async () => {
    document.querySelector<HTMLButtonElement>('[data-action="milk"]')!.click();
    return new Promise<number>((resolve) => {
      const measure = () => {
        const straw = document.querySelector<SVGGElement>(".drinking .straw");
        const head = document.querySelector<SVGGElement>(".sipping .head");
        if (!straw || !head) {
          requestAnimationFrame(measure);
          return;
        }
        const tip = new DOMPoint(18, -25).matrixTransform(
          straw.getScreenCTM()!,
        );
        const mouth = new DOMPoint(170, 187).matrixTransform(
          head.getScreenCTM()!,
        );
        resolve(Math.hypot(tip.x - mouth.x, tip.y - mouth.y));
      };
      requestAnimationFrame(measure);
    });
  });
  expect(gap).toBeLessThan(4);
  await choose(page, "apple");
  // The chew lasts 340 ms. Check on animation frames to catch the short pose.
  await page.waitForFunction(() => !!document.querySelector(".pipo.chewing"));
  await choose(page, "banana");
  await choose(page, "next");
  await choose(page, "train");
  await expect(page.locator(".finish .burst i")).toHaveCount(18);
  await page.waitForFunction(
    () => !!document.querySelector(".finish .beaming"),
  );
  await expect(page.locator(".burst,.beaming,.feeding,.tracking")).toHaveCount(
    0,
  );
  await expect(page.locator(".finish .paw")).toBeVisible();
});

test("switching to reduced motion during feedback releases the trial exactly once", async ({
  page,
}) => {
  await reachMilk(page);
  let attempts = 0;
  page.on("request", (r) => {
    if (r.url().endsWith("/v1/attempts")) attempts++;
  });
  await choose(page, "milk");
  await expect(page.locator(".feeding")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".bubble")).toContainText("apple");
  expect(attempts).toBe(1);
  await expect(page.locator(".burst,.tracking,.beaming,.drinking")).toHaveCount(
    0,
  );
  await choose(page, "apple");
  await choose(page, "banana");
  await choose(page, "next");
  await choose(page, "bear");
  await expect(page.locator(".finish")).toBeVisible();
  await expect(page.locator(".burst,.tracking,.beaming,.drinking")).toHaveCount(
    0,
  );
  expect(attempts).toBe(3);
});
