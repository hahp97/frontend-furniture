import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

export function product(index: number, name = `Studio print ${index}`) {
  return {
    id: `ast_${String(index).padStart(5, "0")}`,
    name,
    project: "Nordic Loft",
    status: "approved",
    created_at: "2026-01-01T00:00:00Z",
    width: 200,
    height: 200,
    url: `/img/assets/${index}.png`,
  };
}

export const test = base.extend({
  page: async ({ page }, runTest) => {
    await page.route("**/api/assets?*", (route) => route.fulfill({
      json: { items: [], total: 0, next_cursor: null },
    }));
    await page.route("**/img/**", (route) => route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="tan"/></svg>',
    }));
    await page.route("**/api/products/*/frames", (route) => {
      const id = new URL(route.request().url()).pathname.split("/")[3];
      return route.fulfill({
        json: {
          product_id: id,
          frames: Array.from({ length: 36 }, (_, index) => ({
            index, angle: index * 10, width: 200, height: 200,
            url: `/img/frames/${id}/${index}.png`,
          })),
        },
      });
    });
    await runTest(page);
  },
});
