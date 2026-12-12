import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("the sitemap and navigation lead to editorial pages with readable HTML before hydration", async ({ page, request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  const xml = await sitemap.text();
  const titles = new Set<string>();
  await page.goto("/");

  for (const path of ["/studio", "/materials"]) {
    await page.locator(`footer a[href="${path}"]`).click();
    await expect(page.locator("main h1")).toBeVisible();
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(canonical!).pathname).toBe(path);
    expect(xml).toContain(`<loc>${canonical}</loc>`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical!);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
    titles.add(await page.title());
  }

  expect(titles.size).toBe(2);
});
