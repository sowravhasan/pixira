import { test, expect } from "@playwright/test";
test("homepage converter above popular tools, light only", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Image Converter");
  const conv = await page.locator("#converter").boundingBox();
  const pop = await page.getByText("Popular tools").boundingBox();
  expect(conv.y).toBeLessThan(pop.y);
  await expect(page.locator("[data-theme]")).toHaveCount(0);
});
test("desktop nav right-aligned single row", async ({ page }) => {
  await page.goto("/");
  const nav = page.locator(".navlinks");
  if (await nav.isVisible()) {
    const box = await nav.boundingBox(); const vw = page.viewportSize().width;
    expect(box.x + box.width).toBeGreaterThan(vw * 0.7);
  }
});
test("tool search filters", async ({ page }) => {
  await page.goto("/tools/");
  await page.fill("#toolSearch", "passport");
  await expect(page.getByText("Passport photo maker")).toBeVisible();
});
for (const path of ["/image-to-pdf/","/pdf-to-image/","/docx-to-pdf/","/resize-image/","/passport-photo-maker/","/remove-background/"]) {
  test(`tool page loads ${path}`, async ({ page }) => {
    const errors = []; page.on("pageerror", e => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator(".drop")).toBeVisible();
    expect(errors).toEqual([]);
  });
}
test("no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("measurable alignment: nav right edge = container right edge", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const m = await page.evaluate(() => {
    const wrap = document.querySelector("header .wrap").getBoundingClientRect();
    const nav = document.querySelector(".navlinks").getBoundingClientRect();
    const logo = document.querySelector(".brand").getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(document.querySelector("header .wrap")).paddingRight);
    return { wrapRight: wrap.right - pad, navRight: nav.right, wrapLeft: wrap.left + pad, logoLeft: logo.left, navHeight: nav.height };
  });
  expect(Math.abs(m.wrapRight - m.navRight)).toBeLessThanOrEqual(2);
  expect(Math.abs(m.wrapLeft - m.logoLeft)).toBeLessThanOrEqual(2);
  expect(m.navHeight).toBeLessThan(60); // single row
});
test("tool banner left edges align", async ({ page }) => {
  await page.goto("/heic-to-jpg/");
  const m = await page.evaluate(() => {
    const x = (sel) => document.querySelector(sel)?.getBoundingClientRect().left;
    return { crumb: x(".breadcrumbs"), h1: x(".hero h1"), lede: x(".hero .lede") };
  });
  expect(Math.abs(m.crumb - m.h1)).toBeLessThanOrEqual(2);
  expect(Math.abs(m.h1 - m.lede)).toBeLessThanOrEqual(2);
});
for (const width of [320,390,768,1024,1280,1920]) {
  test(`no overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}
