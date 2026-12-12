import type { CDPSession, Locator } from "@playwright/test";
import { expect, product, test } from "./fixtures";

async function bounds(image: Locator) {
  const box = await image.boundingBox();
  if (!box) throw new Error("The viewer image must have visible bounds.");
  return box;
}

type TouchPoint = { x: number; y: number; id: number };

function touch(
  session: CDPSession,
  type: "touchStart" | "touchMove" | "touchEnd",
  touchPoints: TouchPoint[],
) {
  return session.send("Input.dispatchTouchEvent", { type, touchPoints });
}

test("desktop zoom controls, reset and double-click change the image scale", async ({ page }) => {
  await page.goto("/products/ast_00001");
  const image = page.getByRole("img", { name: /degree view/ });
  const zoom = page.getByLabel("Zoom level");
  await expect(zoom).toHaveText("1×");
  const start = await bounds(image);

  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(zoom).toHaveText("1.5×");
  await expect.poll(async () => (await bounds(image)).width).toBeGreaterThan(start.width);
  await page.getByRole("button", { name: "Zoom out" }).click();
  await expect(zoom).toHaveText("1×");

  await image.dblclick();
  await expect(zoom).toHaveText("2×");
  await image.dblclick();
  await expect(zoom).toHaveText("1×");
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.getByRole("button", { name: "Reset view" }).click();
  await expect(zoom).toHaveText("1×");
  await expect.poll(async () => (await bounds(image)).width).toBeCloseTo(start.width, 0);
});

test("the focused viewer steps through a full turn and wraps in both directions", async ({ page }) => {
  await page.goto("/products/ast_00001");
  const stage = page.getByRole("group", { name: "Interactive product view" });
  const image = stage.getByRole("img");
  await expect(page.getByRole("slider")).toHaveCount(0);
  await expect(image).toHaveAttribute("src", /\/0\.png$/);
  await stage.press("ArrowLeft");
  await expect(image).toHaveAttribute("src", /\/35\.png$/);
  for (let i = 0; i < 36; i++) {
    await stage.press("ArrowRight");
    await expect(image).toHaveAttribute("alt", new RegExp(`, ${i * 10} degree view$`));
  }
  await stage.press("ArrowRight");
  await expect(image).toHaveAttribute("src", /\/0\.png$/);
});

test.describe("touchscreen viewer", () => {
  test.use({ viewport: { width: 390, height: 620 }, hasTouch: true, isMobile: true });

  test("rotates halfway around the product with one horizontal swipe", async ({ page, context }) => {
    await page.goto("/products/ast_00001");
    const image = page.getByRole("img", { name: /degree view/ });
    await expect(image).toHaveAttribute("src", /\/0\.png$/);
    await image.scrollIntoViewIfNeeded();
    const box = await bounds(image);
    const x = box.x + box.width / 4;
    const y = box.y + box.height / 2;
    const session = await context.newCDPSession(page);
    await touch(session, "touchStart", [{ x, y, id: 1 }]);
    for (let step = 1; step <= 8; step++) {
      await touch(session, "touchMove", [{ x: x + (box.width * step) / 16, y, id: 1 }]);
    }
    await touch(session, "touchEnd", []);
    await expect(image).toHaveAttribute("src", /\/18\.png$/);
  });

  test("pinch and pan when zoomed, swipe vertically to rotate at 1×, and scroll outside the image", async ({ page, context }) => {
    await page.goto("/products/ast_00001");
    const image = page.getByRole("img", { name: /degree view/ });
    const zoom = page.getByLabel("Zoom level");
    await expect(zoom).toHaveText("1×");
    const session = await context.newCDPSession(page);
    await image.scrollIntoViewIfNeeded();
    const box = await bounds(image);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const fingers = (radius: number) => [{ x: x - radius, y, id: 1 }, { x: x + radius, y, id: 2 }];
    await touch(session, "touchStart", fingers(30));
    for (const radius of [35, 40, 45, 50, 55, 60]) {
      await touch(session, "touchMove", fingers(radius));
    }
    await touch(session, "touchEnd", []);
    await expect(zoom).toHaveText("2×");
    await expect.poll(async () => (await bounds(image)).width).toBeGreaterThan(box.width * 1.8);
    expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);

    const enlarged = await bounds(image);
    await touch(session, "touchStart", [{ x, y, id: 1 }]);
    await touch(session, "touchMove", [{ x: x + 40, y, id: 1 }]);
    await touch(session, "touchEnd", []);
    await expect.poll(async () => (await bounds(image)).x).toBeGreaterThan(enlarged.x + 20);
    await expect(image).toHaveAttribute("src", /\/0\.png$/);

    await page.getByRole("button", { name: "Reset view" }).tap();
    await expect(zoom).toHaveText("1×");
    await image.scrollIntoViewIfNeeded();
    const stage = await bounds(image);
    const startY = stage.y + stage.height * 0.75;
    const startScroll = await page.evaluate(() => window.scrollY);
    await touch(session, "touchStart", [{ x, y: startY, id: 1 }]);
    for (const distance of [15, 30, 50, 75, 100]) {
      await touch(session, "touchMove", [{ x, y: startY - distance, id: 1 }]);
    }
    await touch(session, "touchEnd", []);
    const expectedIndex = (36 + Math.round(-100 / stage.height * 36)) % 36;
    await expect(image).toHaveAttribute("alt", new RegExp(`, ${expectedIndex * 10} degree view$`));
    expect(await page.evaluate(() => window.scrollY)).toBe(startScroll);

    const title = await bounds(page.getByRole("heading", { level: 1 }));
    const outsideY = title.y + title.height / 2;
    await touch(session, "touchStart", [{ x, y: outsideY, id: 1 }]);
    for (const distance of [15, 30, 50, 75, 100]) {
      await touch(session, "touchMove", [{ x, y: outsideY - distance, id: 1 }]);
    }
    await touch(session, "touchEnd", []);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(startScroll + 20);
  });
});

test("direct product links display the matching catalog record alongside the rotation sequence", async ({ page }) => {
  const asset = product(8590, "Stella composition 8590");
  await page.route("**/api/assets?*", (route) => {
    expect(new URL(route.request().url()).searchParams.get("q")).toBe("8590");
    return route.fulfill({ json: { items: [product(2), asset], total: 2, next_cursor: null } });
  });
  await page.goto("/products/ast_08590");
  await expect(page.getByRole("heading", { name: asset.name })).toBeVisible();
  await expect(page.getByText(asset.project, { exact: true })).toBeVisible();
  await expect(page.getByText("36 frames")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Catalog" })).toHaveAttribute("href", "/catalog");
  await expect(page.getByText(asset.id, { exact: true })).toHaveCount(1);
});
