const { test, expect } = require("@playwright/test");
const { readFileSync, readdirSync } = require("node:fs");
const { resolve } = require("node:path");
const data = resolve(__dirname, "test-results", "data");
const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
  const failures = [];
  errors.set(page, failures);
  page.on("popup", () => failures.push("Unexpected window"));
  page.on("dialog", async (d) => {
    failures.push("Unexpected dialog: " + d.type());
    await d.dismiss();
  });
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") failures.push(e.text());
  });
  page.on("request", (r) => {
    if (new URL(r.url()).hostname === "api.github.com")
      failures.push("Unexpected GitHub API request");
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
  await expect(
    page.locator(
      'dialog, [role=dialog], [aria-modal=true], [popover], a[target="_blank"]',
    ),
  ).toHaveCount(0);
});
const fit = async (p) =>
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(0);
const axe = async (page) => {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () =>
    (await window.axe.run()).violations.map((v) => [
      v.id,
      v.nodes.slice(0, 3).map((n) => n.target),
    ]),
  );
  expect(violations).toEqual([]);
};
test("navigation, portrait, downloads and seven responsive widths", async ({
  page,
}) => {
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width > 900 ? 900 : 844 });
    await fit(page);
    const layout = await page.evaluate(() => {
      const css = (selector) =>
        getComputedStyle(document.querySelector(selector));
      return {
        columns: css(".cards").gridTemplateColumns.split(" ").length,
        spacing: parseFloat(css("#projects").paddingTop),
        statTops: Array.from(document.querySelectorAll(".stat strong"), (n) =>
          Math.round(n.getBoundingClientRect().top),
        ),
      };
    });
    expect(layout.columns).toBe(width <= 700 ? 1 : 2);
    expect(layout.spacing).toBeGreaterThanOrEqual(48);
    expect(layout.statTops[0]).toBe(layout.statTops[1]);
    expect(layout.statTops[2]).toBe(layout.statTops[3]);
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll('a[href^="#"]')]
          .filter(
            (a) =>
              !document.getElementById(a.hash.slice(1)) &&
              !(
                a.hash.startsWith("#case-") &&
                document.getElementById(a.hash.replace("#case-", "project-"))
              ),
          )
          .map((a) => a.hash),
      ),
    ).toEqual([]);
    expect(
      await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            ".note,.badge,.stat,.controls,.tile,.credential,.headline,.contact-form,.header-inner,header .links",
          ),
        ]
          .filter(
            (el) =>
              el.scrollWidth > el.clientWidth + 1 ||
              el.scrollHeight > el.clientHeight + 1,
          )
          .map((el) => el.className),
      ),
    ).toEqual([]);
    expect(
      await page.locator("header .brand").evaluate((el) => el.offsetHeight),
    ).toBeLessThan(42);
    if (width === 320) {
      for (const link of await page.locator("header nav a:visible").all()) {
        await link.click();
        await expect(
          page.locator(await link.getAttribute("href")),
        ).toBeInViewport();
      }
      await page.click(".top");
    }
  }
  for (const el of await page
    .locator(
      "header a[href^='#'],footer a[href^='#'],.intro a[href^='#'],.headline a",
    )
    .all()) {
    const hash = await el.getAttribute("href");
    await el.click();
    await expect(page).toHaveURL((url) => url.hash === hash);
    if (hash !== "#home") {
      await expect(page.locator(hash)).toBeInViewport();
      await expect(page.locator("header")).toHaveClass("scrolled");
    } else {
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(page.locator("header")).not.toHaveClass("scrolled");
    }
    await expect(page.locator("header [aria-current]")).toHaveAttribute(
      "href",
      hash,
    );
  }
  const portrait = page.locator(".person img");
  await portrait.evaluate((img) => img.decode());
  await expect(portrait).toHaveAttribute("src", "/profile.webp");
  expect(
    await portrait.evaluate(
      (img) =>
        img.naturalWidth === Number(img.getAttribute("width")) &&
        img.naturalHeight === Number(img.getAttribute("height")),
    ),
  ).toBe(true);
  const dl = page.waitForEvent("download");
  await page.locator(".cv").first().click();
  const file = await dl;
  expect(
    readFileSync(await file.path())
      .subarray(0, 4)
      .toString(),
  ).toBe("%PDF");
  await expect(page.locator("#lab,#activity,.heatmap")).toHaveCount(0);
  await expect(page.locator(".intro a[aria-label=GitHub]")).toHaveAttribute(
    "href",
    "https://github.com/dineshsqlde-dev",
  );
});

test("dark and light themes, keyboard access, timeline and résumé", async ({
  page,
}) => {
  await axe(page);
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await page.click(".theme");
  await page.reload();
  await expect(page.locator("html")).toHaveClass("light");
  await page.locator('header [href="#about"]').click();
  await expect(page.locator(".timeline li")).toHaveCount(2);
  await expect(page.locator(".timeline")).toContainText("Sparity");
  await page.locator("#services summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("dt")).toHaveCount(6);
  await expect(page.locator("dt").last()).toBeVisible();
  await expect(page.getByText("View PDF")).toHaveAttribute(
    "href",
    "/Dinesh-Kumar-Yarragudi.pdf",
  );
  await axe(page);
  await page.click(".theme");
  await expect(page.locator("html")).not.toHaveClass("light");
});
test("animation plays, pauses, resumes, and respects reduced motion", async ({
  page,
}) => {
  const animated = () =>
    page
      .locator(".badge.first")
      .evaluate((el) =>
        el.getAnimations().some((a) => a.playState === "running"),
      );
  expect(await animated()).toBe(false);
  await expect(page.locator(".motion")).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect.poll(animated).toBe(true);
  await page.locator(".motion").click();
  await expect.poll(animated).toBe(false);
  await page.locator(".motion").click();
  await page.locator(".top").click();
  await expect.poll(animated).toBe(true);
  await expect(page.locator(".stat strong b")).toHaveText(["4", "4", "2", "4"]);
});

test("hero badges, inline skill search and categories", async ({ page }) => {
  const tiles = page.locator(".tool-list .tile");
  await expect(tiles).toHaveCount(22);
  for (const badge of await page.locator(".badge").all()) {
    await badge.click();
    await expect(page.locator("#skills h2")).toBeInViewport();
    await expect(tiles.first()).toBeVisible();
    await expect(page.getByLabel("Search skills")).not.toHaveValue("");
  }
  await page.getByLabel("Search skills").fill("fabric");
  await expect(tiles).toHaveCount(2);
  await page.getByLabel("Clear search").click();
  await expect(tiles).toHaveCount(22);
  for (const [i, count] of [22, 6, 3, 3, 7, 3].entries()) {
    await page.locator("#skills .filters button").nth(i).click();
    await expect(tiles).toHaveCount(count);
  }
  await page.getByLabel("Search skills").fill("Unknown");
  await expect(tiles).toHaveCount(0);
  await page.getByText("Show all skills").click();
  await expect(tiles).toHaveCount(22);
});
test("project filters and four inline cases at phone width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const [i, count] of [4, 1, 2, 1].entries()) {
    await page.locator("#projects .filters button").nth(i).click();
    await expect(page.locator(".card")).toHaveCount(count);
  }
  await page.locator("#projects .filters button").first().click();
  for (const id of ["fer", "snap", "tlo", "sat"]) {
    await page.locator(".card." + id + " a").click();
    const d = page.locator("#case-" + id);
    await expect(d).toBeFocused();
    await expect(d.locator("h3")).toBeInViewport();
    await expect(d.locator(".demo")).toBeVisible();
    if (id === "fer") {
      await d.getByText("By region").click();
      await expect(d).toContainText("1550");
    }
    if (id === "snap") {
      await d.getByText("Convert schema").click();
      await expect(d).toContainText("CREATE TABLE");
    }
    if (id === "tlo") {
      await d.getByText("Reapply source records").click();
      await expect(d).toContainText("0 discrepancies");
    }
    if (id === "sat") {
      await d.locator("input").fill("512");
      await expect(d).toContainText("Search path · 512");
    }
    expect(
      await d.evaluate((x) => x.scrollWidth - x.clientWidth),
    ).toBeLessThanOrEqual(1);
    await axe(page);

    await d.getByText("Back to project").click();
    await expect(page.locator(".case")).toHaveCount(0);
    await expect(page.locator("#project-" + id)).toBeInViewport();
  }
});
test("local inbox, validation, clipboard, no public inbox route", async ({
  page,
  request,
}) => {
  await page.getByText("Let’s connect").click();
  const form = page.locator("form");
  await form.locator("button").click();
  await expect(form.locator("[aria-invalid=true]")).toHaveCount(3);
  await expect(form.locator("[name=name]")).toBeFocused();
  await form.locator("[name=name]").fill("Test");
  await form.locator("[name=email]").fill("foo@bar");
  await form.locator("textarea").fill("  ");
  await form.locator("button").click();
  await expect(form.locator("[aria-invalid=true]")).toHaveCount(2);
  await axe(page);
  await form.locator("[name=email]").fill("test@example.org");
  const id = "Test only " + Date.now();
  await form.locator("textarea").fill(id);
  await form.locator("button").click();
  await expect(form).toContainText("Message received");
  expect(readFileSync(resolve(data, "inbox.jsonl"), "utf8")).toContain(id);
  expect(readdirSync(data).some((f) => f.endsWith(".views"))).toBeTruthy();
  expect((await request.get("/inbox.jsonl")).status()).toBe(404);
  expect((await request.post("/api/contact", { data: {} })).status()).toBe(403);
  expect(
    (
      await request.post("/api/contact", {
        headers: { origin: "http://localhost:4182" },
        data: {},
      })
    ).status(),
  ).toBe(400);
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.locator(".email")).toContainText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "dineshsqlde@gmail.com",
  );
});
test("screenshots for desktop, selected work and mobile", async ({ page }) => {
  await expect(page).toHaveScreenshot("hero.png");
  // Keep the sticky header out of element captures regardless of scroll position.
  const hiddenHeader = await page.addStyleTag({
    content: "header { visibility: hidden !important }",
  });
  await expect(page.locator(".cards")).toHaveScreenshot("work.png");
  await page.locator("#credentials").scrollIntoViewIfNeeded();
  await page
    .locator(".credential img")
    .evaluateAll((images) =>
      Promise.all(images.map((image) => image.decode())),
    );
  await expect(page.locator("#credentials")).toHaveScreenshot(
    "credentials.png",
  );
  await hiddenHeader.evaluate((style) => style.remove());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page).toHaveScreenshot("mobile.png");
});

test("static hosting prepares a draft inline and does not auto-launch email", async ({
  page,
}) => {
  await page.route("http://localhost:4182/", (r) =>
    r.fulfill({
      path: resolve(__dirname, "../dist/index.html"),
      contentType: "text/html",
    }),
  );
  await page.reload();
  await page.setViewportSize({ width: 375, height: 780 });
  await page.click('header [href="#contact"]');
  await page.fill("[name=name]", "Test visitor");
  await page.fill("[name=email]", "test@example.org");
  await page.fill("textarea", "Data & analytics");
  await page.getByText("Prepare email").click();
  await expect(page.locator(".draft")).toContainText("Data & analytics");
  await expect(page.locator(".draft a")).toHaveAttribute(
    "href",
    /^mailto:dineshsqlde@gmail.com.*Data%20%26%20analytics/,
  );
  await page.getByText("Copy draft").click();
  await expect(page.locator(".draft")).toContainText("Copied");
  await expect(page).toHaveURL(/#contact$/);
  await page.fill("textarea", "Another question");
  await expect(page.locator(".draft")).toHaveCount(0);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await page.getByText("Copy email").click();
  await expect(page.locator(".copy")).toContainText("Select and copy");
  await fit(page);
});
test("direct link to selected work after a fresh load", async ({ page }) => {
  await page.goto("/?direct=1#work");
  await expect(page.locator("#projects h2")).toBeInViewport();
});

test("all certifications are on the page and linked directly", async ({
  page,
}) => {
  const section = page.locator("#credentials");
  const cards = section.locator(".credential");
  await expect(cards).toHaveCount(4);
  await expect(cards.locator(".exam")).toHaveText([
    "DP-800",
    "DP-700",
    "DP-600",
    "DP-900",
  ]);
  await expect(section.locator(".honor")).toHaveText(
    "Employee of the Quarter, 2025",
  );
  await expect(section.locator("button")).toHaveCount(0);
  await page.locator('.stat a[href="#credentials"]').click();
  await expect(section.locator("h2")).toBeInViewport();
  await expect(page.locator("dialog")).toHaveCount(0);
  const expected = [
    ["129a8068b28d5d82", "2026-12-30"],
    ["78168BBD3BE51D65", "2025-11-29"],
    ["443D6EB5BAAF6ABA", "2025-04-18"],
    ["9E05198CAE57F515", "2024-09-15"],
  ];
  const schema = JSON.parse(
    await page.locator('script[type="application/ld+json"]').textContent(),
  );
  expect(schema.hasCredential).toHaveLength(expected.length);
  for (const [i, [id, date]] of expected.entries()) {
    const card = cards.nth(i);
    const url =
      "https://learn.microsoft.com/en-us/users/dineshkumaryarragudi-8661/credentials/" +
      id;
    await expect(card.locator("h3")).toBeVisible();
    await expect(card.locator("time")).toHaveAttribute("datetime", date);
    await expect(
      card.getByRole("link", { name: /Verify credential/ }),
    ).toHaveAttribute("href", url);
    expect(schema.hasCredential[i].url).toBe(url);
    await card.locator("img").evaluate((img) => img.decode());
  }
  await page.setViewportSize({ width: 375, height: 844 });
  await page.click(".top");
  await page.click('header [href="#credentials"]');
  await expect(page).toHaveURL(/#credentials$/);
  await expect(page.locator("dialog")).toHaveCount(0);
  await expect(section.locator("h2")).toBeInViewport();
  await fit(page);
  await axe(page);
});

test("engineering notes, related cases and deep linking", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.locator("#projects .filters").getByText("Reporting").click();
  for (const [i, id] of ["tlo", "fer", "sat"].entries()) {
    const item = page.locator(".notes details").nth(i);
    await item.locator("summary").click();
    await expect(item.locator("p").first()).toBeVisible();
    await item.locator("a").click();
    await expect(page.locator("#case-" + id + " h3")).toBeInViewport();
    await expect(page).toHaveURL(new RegExp("#case-" + id + "$"));
  }
  await page.reload();
  await expect(page.locator("#case-sat h3")).toBeInViewport();
  await page.locator("#case-sat a").click();
  await page.goBack();
  await expect(page.locator("#case-sat h3")).toBeInViewport();
});
