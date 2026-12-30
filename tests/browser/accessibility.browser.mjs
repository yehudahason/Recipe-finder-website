import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { preview } from "vite";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
let browser;
let server;
let origin;

before(async () => {
  server = await preview({
    preview: { host: "127.0.0.1", port: 0, strictPort: true },
  });
  const { port } = server.httpServer.address();
  origin = `http://127.0.0.1:${port}/Recipe-finder-website/`;
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
  if (server) await new Promise((resolve) => server.httpServer.close(resolve));
});

async function openPage(t, route = "/", width = 1440) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  t.after(async () => {
    if (!page.isClosed()) await page.close();
  });
  // Keep the tests independent of the external font service.
  await page.route("https://fonts.googleapis.com/**", (route) => route.abort());
  await page.route("https://fonts.gstatic.com/**", (route) => route.abort());
  await page.goto(`${origin}#${route}`, { waitUntil: "domcontentloaded" });
  await page.getByRole("main").waitFor();
  return page;
}

async function checkFocus(locator) {
  await locator.waitFor({ state: "visible" });
  const element = await locator.elementHandle();
  await locator
    .page()
    .waitForFunction((element) => element === document.activeElement, element);
}

async function checkAxe(page) {
  if (!(await page.evaluate(() => Boolean(window.axe))))
    await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const results = await window.axe.run({
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
    return results.violations.map(({ id, description, nodes }) => ({
      id,
      description,
      targets: nodes.map(({ target }) => target),
    }));
  });
  assert.deepEqual(violations, []);
}

test("desktop navigation, skip link and route focus work with the keyboard", async (t) => {
  const page = await openPage(t);
  await page.keyboard.press("Tab");
  await checkFocus(page.getByRole("link", { name: "Skip to main content" }));
  await page.keyboard.press("Enter");
  await checkFocus(page.getByRole("main"));
  await page.getByRole("link", { name: "About", exact: true }).click();
  await page
    .getByRole("heading", { level: 1, name: /Help more people cook/ })
    .waitFor();
  await checkFocus(page.getByRole("main"));
  assert.equal(await page.title(), "About | Healthy Recipe Finder");
});

test("mobile navigation is a disclosure with DOM-order keyboard access and Escape", async (t) => {
  const page = await openPage(t, "/", 375);
  const toggle = page.getByRole("button", { name: /navigation/ });
  const nav = page.getByRole("navigation", { name: "Primary" });
  await nav.waitFor({ state: "hidden" });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await checkFocus(toggle);
  await page.keyboard.press("Enter");
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  await page.keyboard.press("Tab");
  await checkFocus(nav.getByRole("link", { name: "Home", exact: true }));
  await page.keyboard.press("Tab");
  await checkFocus(nav.getByRole("link", { name: "About", exact: true }));
  await page.keyboard.press("Escape");
  await checkFocus(toggle);
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  await nav.waitFor({ state: "hidden" });
  await page.keyboard.press("Tab");
  await checkFocus(page.getByRole("link", { name: "Start exploring" }));
});

test("filters, no-results recovery, details, related recipes and history preserve focus", async (t) => {
  const page = await openPage(t, "/recipes");
  const search = page.getByRole("searchbox", {
    name: "Search by name or ingredient",
  });
  const status = page.getByRole("status");
  await page.waitForFunction(() =>
    document
      .querySelector('[role="status"]')
      ?.textContent?.includes("8 recipes found"),
  );
  await search.fill("does not exist");
  await checkFocus(search);
  assert.equal(await status.textContent(), "0 recipes found");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await search.fill("Mediterranean");
  const opener = page.getByRole("button", {
    name: "View Recipe: Mediterranean Chickpea Salad",
  });
  await opener.focus();
  await page.keyboard.press("Enter");
  const heading = page.getByRole("heading", {
    level: 1,
    name: "Mediterranean Chickpea Salad",
  });
  await checkFocus(heading);
  assert.ok(page.url().includes("recipe=mediterranean-chickpea-salad"));
  assert.equal(
    await page
      .getByRole("list", { name: "More recipes" })
      .getByRole("button")
      .count(),
    3,
  );
  await page.goBack();
  await checkFocus(opener);
  assert.equal(await search.inputValue(), "Mediterranean");
  await page.goForward();
  await checkFocus(heading);
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("button", { name: "Recipes" })
    .click();
  await checkFocus(opener);
});

for (const route of [
  "/",
  "/about",
  "/recipes",
  "/recipes?recipe=mediterranean-chickpea-salad",
]) {
  test(`${route} has no horizontal overflow or broken images at common widths`, async (t) => {
    const page = await openPage(t, route);
    if (route.startsWith("/recipes")) {
      await page
        .getByRole("button", { name: /View Recipe:/ })
        .first()
        .waitFor();
    }
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const geometry = await page.evaluate(async () => {
        await Promise.all(
          Array.from(document.images, (image) =>
            image.decode().catch(() => {}),
          ),
        );
        return {
          width: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          broken: Array.from(document.images)
            .filter((image) => !image.naturalWidth)
            .map((image) => image.src),
        };
      });
      assert.ok(
        geometry.scrollWidth <= geometry.width,
        `${route} overflows at ${width}px`,
      );
      assert.deepEqual(geometry.broken, []);
    }
  });
}

for (const width of [375, 1440]) {
  test(`axe WCAG A/AA checks on all views at ${width}px`, async (t) => {
    for (const route of [
      "/",
      "/about",
      "/recipes",
      "/recipes?recipe=mediterranean-chickpea-salad",
    ]) {
      const page = await openPage(t, route, width);
      if (route.startsWith("/recipes")) {
        await page
          .getByRole("button", { name: /View Recipe:/ })
          .first()
          .waitFor();
      }
      await checkAxe(page);
      if (width === 375 && route === "/") {
        await page.getByRole("button", { name: "Open navigation" }).click();
        await checkAxe(page);
      }
      await page.close();
    }
  });
}

test("mobile navigation closes on outside clicks and switching to desktop", async (t) => {
  const page = await openPage(t, "/", 375);
  const toggle = page.getByRole("button", { name: /navigation/ });
  const nav = page.getByRole("navigation", { name: "Primary" });
  await toggle.click();
  await nav.waitFor();
  await page.getByRole("heading", { name: "What you'll get" }).click();
  await nav.waitFor({ state: "hidden" });
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  await toggle.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await nav.waitFor({ state: "visible" });
  await toggle.waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 375, height: 900 });
  await nav.waitFor({ state: "hidden" });
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
});

test("keyboard focus and menu icon remain visible in forced colors with reduced motion", async (t) => {
  const page = await openPage(t, "/", 375);
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await checkFocus(toggle);
  const style = await toggle.evaluate((button) => {
    const svg = button.querySelector("svg");
    return {
      outline: getComputedStyle(button).outlineStyle,
      iconFill: getComputedStyle(svg).fill,
      iconColor: getComputedStyle(svg).color,
    };
  });
  assert.notEqual(style.outline, "none");
  assert.equal(style.iconFill, style.iconColor);
  await page.keyboard.press("Enter");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await nav.waitFor();
  const transition = await nav.evaluate((element) =>
    parseFloat(getComputedStyle(element).transitionDuration),
  );
  assert.ok(transition < 0.01, "Menu transitions are reduced");
});
