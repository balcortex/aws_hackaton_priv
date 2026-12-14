import { expect, test, type Page } from "@playwright/test";

const tap = async (page: Page, id: string) => {
  if (["breakfast", "sound", "family"].includes(id)) {
    await page.locator("#app.welcome,#app.story").waitFor();
    if (await page.locator(".welcome .extras[hidden]").count())
      await page.keyboard.press("Escape");
  }
  await page
    .locator('[data-action="' + id + '"]')
    .first()
    .click();
};
async function start(page: Page) {
  await page.goto("/");
  for (const id of ["breakfast", "tray", "apple", "banana", "milk"])
    await tap(page, id);
}
async function family(page: Page) {
  await tap(page, "family");
  const label = await page.getByRole("dialog").locator("label").innerText();
  const sum = label.match(/\d+/g)!.reduce((t, n) => t + Number(n), 0);
  await page.getByRole("textbox").fill(String(sum));
  await page.getByRole("button", { name: "Ver progreso" }).click();
}

test("a returning learner gets an approved first question from the planner", async ({
  page,
}) => {
  await page.goto("/");
  await tap(page, "sound");
  await page.evaluate(async () => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open("pipalo", 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("guest", "readwrite");
        const store = tx.objectStore("guest");
        const read = store.get("breakfast");
        read.onsuccess = () => {
          const profile = read.result;
          profile.results = {
            apple: {
              state: "introduced",
              evidence: { independent: 1, assisted: 0, misses: 0 },
            },
          };
          store.put(profile, "breakfast");
        };
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
    });
  });
  await page.reload();
  await page.route("**/v1/episodes/plan", async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      apple: { independent: 1, support: 0 },
      banana: { independent: 0, support: 0 },
      milk: { independent: 0, support: 0 },
    });
    await route.fulfill({ json: { first: "milk" } });
  });
  await tap(page, "breakfast");
  const planned = page.waitForResponse("**/v1/episodes/plan");
  await tap(page, "tray");
  await planned;
  for (const id of ["apple", "banana", "milk"]) await tap(page, id);
  await expect(page.locator(".find .cue")).toHaveAttribute("data-cue", "milk");
  await expect(page.locator(".bubble > span")).toContainText("milk");
  await tap(page, "milk");
  await expect(page.locator(".find .cue")).toHaveAttribute("data-cue", "apple");
});
test("desktop and portrait layout", async ({ page }, info) => {
  await page.goto("/");
  await page.locator(".welcome .pet").waitFor();
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: info.outputPath("home-" + width + ".png"),
      animations: "disabled",
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await start(page);
  await page.screenshot({
    path: info.outputPath("find.png"),
    animations: "disabled",
  });
  expect(
    await page.evaluate(() => [
      window.scrollX,
      window.scrollY,
      document.documentElement.scrollWidth,
    ]),
  ).toEqual([0, 0, 320]);
});

test("Feed Me uses planned difficulty and keeps the child's branch choice", async ({
  page,
}) => {
  await page.route("**/v1/episodes/feed-plan", async (route) => {
    expect(route.request().postDataJSON().milk.independent).toBe(1);
    await route.fulfill({
      json: { apple: "three", banana: "three", milk: "two" },
    });
  });
  await start(page);
  await tap(page, "apple");
  await tap(page, "banana");
  const planned = page.waitForResponse("**/v1/episodes/feed-plan");
  await tap(page, "milk");
  await planned;
  await expect(page.locator(".branch")).toBeVisible();
  await tap(page, "milk");
  await expect(page.locator(".feed .choices .plate")).toHaveCount(2);
  await expect(page.locator(".bubble > span")).toContainText("milk");
  await page.reload();
  await expect(page.locator(".feed .choices .plate")).toHaveCount(2);
  await tap(page, "milk");
  await expect(page.locator(".feed .choices .plate")).toHaveCount(3);
  await expect(page.locator(".bubble > span")).toContainText("apple");
});
test("assisted answer, resume, both foods, no microphone, guest gift and dashboard", async ({
  page,
}, info) => {
  await start(page);
  await page.locator('.choices button:not([data-action="apple"])').click();
  await expect(page.locator(".bubble > span")).toContainText(
    /^(Leche|Plátano)/,
  );
  await expect(page.locator(".cue")).toHaveAttribute("data-cue", "apple");
  for (const id of ["apple", "banana", "milk"]) await tap(page, id);
  await tap(page, "milk");
  await expect(page.locator(".bubble")).toContainText("milk");
  await page.reload();
  for (const id of ["milk", "apple", "banana"]) await tap(page, id);
  await tap(page, "next");
  await tap(page, "bear");
  await expect(page.locator(".finish")).toBeVisible();
  await page.reload();
  await tap(page, "home");
  await page.keyboard.press("Escape");
  await expect(page.locator(".toy")).toHaveAttribute("data-action", "bear");
  await family(page);
  await expect(page.locator("tbody tr").first().locator("td")).toHaveText([
    "1",
    "1",
  ]);
  await expect(page.getByRole("dialog")).toContainText("1 desayuno en total");
  await page.screenshot({
    path: info.outputPath("dashboard.png"),
    animations: "disabled",
  });
});
test("failed evaluation retries the same trial and follows fruit first", async ({
  page,
}) => {
  await start(page);
  await page.route("**/v1/attempts", (route) => route.abort(), { times: 1 });
  await tap(page, "apple");
  await tap(page, "retry");
  await tap(page, "banana");
  await tap(page, "milk");
  await tap(page, "banana");
  for (const id of ["banana", "apple", "milk"]) await tap(page, id);
  await tap(page, "next");
  await tap(page, "train");
  await expect(page.locator(".finish")).toBeVisible();
});

test("rapid taps, parent challenge and local deletion", async ({ page }) => {
  await start(page);
  await page
    .locator("[data-action=apple]")
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  await expect(page.locator(".bubble")).toContainText("banana");
  await tap(page, "home");
  await tap(page, "family");
  await page.getByRole("textbox").fill("0");
  await page.getByRole("button", { name: "Ver progreso" }).click();
  await expect(page.locator("table")).toHaveCount(0);
  await page.getByRole("button", { name: "Cerrar" }).click();
  await family(page);
  await expect(page.locator("tbody tr").first().locator("td")).toHaveText([
    "1",
    "0",
  ]);
  await page.getByText("Borrar progreso").click();
  await page.getByText("Sí, borrar todo").click();
  await expect(page.locator(".welcome .pet")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Desayuno", exact: true }),
  ).toBeVisible();
});

test("follow pictures from start to finish with no sound, captions or motion", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await tap(page, "sound");
  const picture = page.locator(".cue");
  const action = page.locator(".primary");
  const breakfast = page.locator("[data-action=breakfast]");
  await expect(breakfast).toHaveText("");
  await breakfast.click();
  await expect(picture).toHaveAttribute("data-cue", "tray");
  await page.locator(".choices .plate").click();
  for (let i = 0; i < 3; i++) await page.locator(".choices .plate").click();
  async function matchPicture() {
    await expect(page.locator(".choices .plate").first()).toBeEnabled();
    const id = await picture.getAttribute("data-cue");
    expect(["apple", "banana", "milk"]).toContain(id);
    await tap(page, id!);
  }
  await page.screenshot({ path: info.outputPath("picture-match.png") });
  for (let i = 0; i < 3; i++) await matchPicture();
  await expect(picture).toHaveAttribute("data-cue", "branch");
  await page.locator(".choices .plate").first().click();
  for (let i = 0; i < 3; i++) await matchPicture();
  await expect(page.locator(".repeat .primary svg")).toBeVisible();
  await action.click();
  await expect(picture).toHaveAttribute("data-cue", "gift");
  await page.locator(".choices .plate").first().click();
  await expect(picture).toHaveAttribute("data-cue", "finish");
  await action.click();
  await family(page);
  for (const row of await page.locator("tbody tr").all())
    await expect(row.locator("td")).toHaveText(["0", "2"]);
  await page.getByLabel("Mostrar subtítulos").check();
  await page.getByRole("button", { name: "Guardar y volver" }).click();
  // The save must complete and the dialog must close before the reload.
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.reload();
  await tap(page, "breakfast");
  await expect(page.locator(".captioned > span")).toContainText("bandeja");
});
