import { expect, test, type Page } from "@playwright/test";

async function openGame(page: Page) {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [],
        cancel() {},
        speak(u: SpeechSynthesisUtterance) {
          spoken.push(u.lang + " " + u.text.trim());
          document.body.dataset.speech = JSON.stringify(spoken);
          u.dispatchEvent(new Event("start"));
          u.dispatchEvent(new Event("end"));
        },
      },
    });
  });
  await page.goto("/");
  await page.locator(".welcome .pet").waitFor();
  await page.keyboard.press("Escape");
  await page.evaluate(() => delete document.body.dataset.speech);
  await page.getByRole("button", { name: "Desayuno", exact: true }).click();
}

test("local audio plays, stops on mute, replays and stops on navigation", async ({
  page,
}) => {
  const body = page.locator("body");
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes(".mp3")) requests.push(new URL(r.url()).pathname);
  });
  await openGame(page);
  await expect(body).toHaveClass(/talk/);
  expect(requests[0]).toMatch(/^\/assets\/wake-.*\.mp3$/);
  await page.locator("[data-action=sound]").click();
  await expect(body).not.toHaveClass(/talk/);
  await page.locator("[data-action=tray]").click();
  await expect(body).not.toHaveClass(/talk/);
  await page.locator("[data-action=sound]").click();
  await expect(body).toHaveClass(/talk/);
  expect(requests.at(-1)).toContain("discover-apple");
  await expect(body).not.toHaveClass(/talk/);
  await page
    .locator(".bubble span")
    .evaluate((el) => (el.textContent = "Untrusted"));
  await page.locator(".bubble button").click();
  await expect(body).toHaveClass(/talk/);
  await page.locator("[data-action=home]").click();
  await expect(body).not.toHaveClass(/talk/);
  expect(await body.getAttribute("data-speech")).toBeNull();
});

test("a correct choice plays praise before the next teaching clip", async ({
  page,
}) => {
  const clips: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith(".mp3")) clips.push(path);
  });
  await openGame(page);
  for (const id of ["tray", "apple", "banana", "milk", "apple"]) {
    await page.locator(`[data-action=${id}]`).first().click();
  }
  await expect
    .poll(() => clips.slice(-2))
    .toEqual([
      expect.stringMatching(/^\/assets\/success-/),
      expect.stringMatching(/^\/assets\/find-banana-/),
    ]);
  await expect(page.locator("body")).toHaveClass(/talk/);
  expect(await page.locator("body").getAttribute("data-speech")).toBeNull();
});

test("speech marks cue the word, ears and fruit only during teaching", async ({
  page,
}, info) => {
  await openGame(page);
  await expect(page.locator(".pipo")).toHaveAttribute("data-mood", "surprised");
  await page.waitForSelector('.spoken:text-is("bandeja")');
  await page.screenshot({ path: info.outputPath("surprised.png") });
  await page.locator("[data-action=tray]").click();
  await expect(page.locator(".pipo")).toHaveAttribute("data-mood", "teaching");
  await expect(page.locator(".bubble > span")).toHaveText(
    "Manzana en inglés se dice apple.",
  );
  await page.waitForSelector(".pipo.accent[data-mouth]", { state: "attached" });
  expect(await page.locator(".bubble .spoken").textContent()).toBe("apple");
  await expect(page.locator(".named[data-action=apple]")).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("teaching.png") });
  await page.locator(".bubble button").click();
  await expect(page.locator(".named")).toHaveCount(0);
  for (const id of ["apple", "banana", "milk"])
    await page.locator(`[data-action=${id}]`).click();
  await expect(page.locator(".pipo")).toHaveAttribute("data-mood", "curious");
  await page.waitForSelector('.find .spoken[lang="en-US"]');
  await expect(page.locator(".named")).toHaveCount(0);
  await expect(page.locator(".cue")).toHaveAttribute("data-cue", "find");
  await expect(page.locator(".illustrated .sr-only")).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("curious.png") });
  await page.locator("[data-action=sound]").click();
  await expect(page.locator(".cue")).toHaveAttribute("data-cue", "apple");
  await expect(
    page.locator(".spoken,.named,[data-mouth],[data-mood],.accent"),
  ).toHaveCount(0);
});

test("reduced motion leaves the caption and character still during playback", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openGame(page);
  await expect(page.locator(".pipo")).toHaveAttribute("data-mood", "surprised");
  await expect(page.locator(".spoken,.named,[data-mouth],.accent")).toHaveCount(
    0,
  );
  await expect(page.locator(".bubble")).toContainText("bandeja");
});

test("unavailable clips fall back to the catalog with explicit language switches", async ({
  page,
}) => {
  await page.route("**/*.mp3", (route) => route.abort());
  await openGame(page);
  await page.locator("[data-action=tray]").click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-speech",
    /es-MX Manzana en inglés se dice","en-US apple/,
  );
  await page
    .locator(".bubble span")
    .evaluate((el) => (el.textContent = "Untrusted"));
  await page.locator(".bubble button").click();
  await expect
    .poll(
      async () =>
        (await page.locator("body").getAttribute("data-speech"))?.match(
          /en-US apple/g,
        )?.length,
    )
    .toBe(2);
  await expect(page.locator("body")).not.toHaveAttribute(
    "data-speech",
    /Untrusted/,
  );
});
