import { expect, product, test } from "./fixtures";

test("the homepage previews eight distinct products in two desktop rows with a catalog link below", async ({ page }) => {
  const ready = Promise.withResolvers<void>();
  const items = Array.from({ length: 24 }, (_, index) => product(index));

  await page.route("**/api/assets?*", async (route) => {
    await ready.promise;
    return route.fulfill({ json: { items, total: items.length, next_cursor: null } });
  });

  await page.goto("/", { waitUntil: "domcontentloaded" });
  const selection = page.getByRole("list", { name: "Selected products" });
  await expect(selection.locator("li[aria-hidden=true]")).toHaveCount(8);
  const all = page.getByRole("link", { name: "View all", exact: true });
  await expect(all).toHaveAttribute("href", "/catalog");
  ready.resolve();
  const links = selection.getByRole("link");
  await expect(links).toHaveCount(8);
  await expect(selection.locator('img[loading="lazy"]')).toHaveCount(8);
  await expect(selection.locator('img[fetchpriority="high"]')).toHaveCount(0);
  const hrefs = await links.evaluateAll((cards) => cards.map((card) => card.getAttribute("href")));
  expect(new Set(hrefs).size).toBe(8);
  expect(hrefs.every((href) => href?.startsWith("/products/ast_"))).toBe(true);
  const rowTops = await selection.getByRole("listitem").evaluateAll((items) =>
    items.map((item) => item.getBoundingClientRect().top));
  expect(new Set(rowTops.slice(0, 4)).size).toBe(1);
  expect(new Set(rowTops.slice(4)).size).toBe(1);
  expect(rowTops[4]).toBeGreaterThan(rowTops[0]);
  const selectionBottom = await selection.evaluate((grid) => grid.getBoundingClientRect().bottom);
  expect(await all.evaluate((link) => link.getBoundingClientRect().top)).toBeGreaterThanOrEqual(selectionBottom);
  const main = page.getByRole("main");
  await expect(main.locator('a[href="/materials"]')).toBeVisible();
  await expect(main.locator('a[href="/studio"]')).toBeVisible();

  for (const [width, count] of [[768, 6], [390, 4]]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(links).toHaveCount(count);
    const visibleRows = await links.evaluateAll((cards) =>
      new Set(cards.map((card) => card.getBoundingClientRect().top)).size);
    expect(visibleRows).toBe(2);
  }

  await all.click();
  await expect(page).toHaveURL(/\/catalog$/);
  await expect(page.getByRole("list", { name: "Products" }).getByRole("link")).toHaveCount(24);
});

test("the homepage can feature products from the last page of the library", async ({ page }) => {
  const items = Array.from({ length: 25 }, (_, index) => product(index));
  await page.addInitScript(() => { Math.random = () => 0.99; });
  await page.route("**/api/assets?*", (route) => {
    const params = new URL(route.request().url()).searchParams;
    const number = Number(params.get("page"));
    const limit = Number(params.get("limit"));
    return route.fulfill({ json: {
      items: items.slice((number - 1) * limit, number * limit),
      total: items.length,
      next_cursor: null,
    } });
  });

  await page.goto("/");
  const links = page.getByRole("list", { name: "Selected products" }).getByRole("link");
  await expect(links).toHaveCount(8);
  await expect(links.filter({ hasText: "Studio print 24" })).toHaveCount(1);
});
