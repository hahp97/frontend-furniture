import { expect, product, test } from "./fixtures";

function cursorResponse(items: ReturnType<typeof product>[], cursor: string | null) {
  const offset = cursor === null ? 0 : Number(cursor.replace("offset-", ""));
  return {
    items: items.slice(offset, offset + 30),
    total: items.length,
    next_cursor: offset + 30 < items.length ? `offset-${offset + 30}` : null,
  };
}

test("scrolling appends products until the last cursor and searching starts a new list", async ({ page }) => {
  const items = Array.from({ length: 61 }, (_, index) => product(index));
  const requests: { search: string | null; cursor: string | null }[] = [];
  await page.route("**/api/assets?*", (route) => {
    const params = new URL(route.request().url()).searchParams;
    expect(params.has("page")).toBe(false);
    const search = params.get("q");
    const cursor = params.get("cursor");
    requests.push({ search, cursor });
    return route.fulfill({ json: cursorResponse(search ? [product(100, "Copper study")] : items, cursor) });
  });

  await page.goto("/catalog");
  const cards = page.getByRole("list", { name: "Products" }).getByRole("link");
  await expect(cards).toHaveCount(30);
  const fullyVisible = await cards.evaluateAll((links) => links.filter((link) => {
    const rect = link.getBoundingClientRect();
    return rect.top >= 0 && rect.left >= 0 && rect.bottom <= innerHeight && rect.right <= innerWidth;
  }).length);
  expect(fullyVisible).toBeGreaterThanOrEqual(10);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(cards.nth(9)).toBeInViewport({ ratio: 1 });
  await cards.last().scrollIntoViewIfNeeded();
  await expect(cards).toHaveCount(60);
  await cards.last().scrollIntoViewIfNeeded();
  await expect(cards).toHaveCount(61);
  await cards.last().scrollIntoViewIfNeeded();
  await expect(cards.first()).toContainText("Studio print 0");
  await expect(cards.last()).toContainText("Studio print 60");
  await expect(page.getByRole("button", { name: "Load more products" })).toHaveCount(0);
  expect(requests[0].cursor).toBeNull();
  expect(requests.map(({ cursor }) => cursor).filter(Boolean)).toEqual(["offset-30", "offset-60"]);

  await page.getByRole("textbox", { name: "Search products by name" }).pressSequentially("Copper", { delay: 20 });
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Copper study");
  expect(requests.filter(({ search }) => search)).toEqual([{ search: "Copper", cursor: null }]);
});

test("changing a filter drops old pages and requests the first matching batch", async ({ page }) => {
  const items = Array.from({ length: 45 }, (_, index) => product(index));
  const filtered = product(50, "Approved walnut study");
  const filteredCursors: (string | null)[] = [];
  await page.route("**/api/assets?*", (route) => {
    const params = new URL(route.request().url()).searchParams;
    const cursor = params.get("cursor");
    const approved = params.get("status") === "approved";
    if (approved) filteredCursors.push(cursor);
    return route.fulfill({ json: cursorResponse(approved ? [filtered] : items, cursor) });
  });

  await page.goto("/catalog");
  const cards = page.getByRole("list", { name: "Products" }).getByRole("link");
  await expect(cards).toHaveCount(30);
  await cards.last().scrollIntoViewIfNeeded();
  await expect(cards).toHaveCount(45);
  const approved = page.getByRole("radio", { name: "Approved" });
  await approved.click();
  await expect(approved).toBeChecked();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Approved walnut study");
  await expect(cards.first().getByRole("heading", { name: "Approved walnut study" })).toBeVisible();
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(approved).not.toBeChecked();
  expect(filteredCursors).toEqual([null]);
});

test("retrying a failed append keeps previous products and resumes from the same cursor", async ({ page }) => {
  const items = Array.from({ length: 31 }, (_, index) => product(index));
  let fail = true;
  const cursors: (string | null)[] = [];
  await page.route("**/api/assets?*", (route) => {
    const cursor = new URL(route.request().url()).searchParams.get("cursor");
    cursors.push(cursor);
    if (cursor && fail) {
      return route.fulfill({ status: 400, json: { error: { code: "invalid_request", message: "Could not load more products." } } });
    }
    return route.fulfill({ json: cursorResponse(items, cursor) });
  });
  await page.goto("/catalog");
  const cards = page.getByRole("list", { name: "Products" }).getByRole("link");
  await expect(cards).toHaveCount(30);
  await cards.last().scrollIntoViewIfNeeded();
  const retry = page.getByRole("button", { name: "Try again" });
  await expect(retry).toBeVisible();
  await expect(cards).toHaveCount(30);
  await expect(cards.first()).toContainText("Studio print 0");
  fail = false;
  await retry.click();
  await expect(cards).toHaveCount(31);
  await expect(cards.last()).toContainText("Studio print 30");
  expect(cursors[0]).toBeNull();
  expect(cursors.filter(Boolean)).toEqual(["offset-30", "offset-30"]);
});

test("a catalog error offers a retry that can recover", async ({ page }) => {
  let fail = true;
  await page.route("**/api/assets?*", (route) => fail
    ? route.fulfill({ status: 400, json: { error: { code: "invalid_request", message: "Invalid request." } } })
    : route.fulfill({ json: { items: [product(1)], total: 1, next_cursor: null } }));
  await page.goto("/catalog");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("could not be loaded");
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("link", { name: /Studio print 1/ })).toBeVisible();
});

test("a slow previous search cannot replace the current results", async ({ page }) => {
  let releaseOldSearch!: () => void;
  const oldSearch = new Promise<void>((resolve) => { releaseOldSearch = resolve; });
  let oldSearchSettled!: () => void;
  const settled = new Promise<void>((resolve) => { oldSearchSettled = resolve; });

  await page.route("**/api/assets?*", async (route) => {
    const search = new URL(route.request().url()).searchParams.get("q") ?? "Initial";
    if (search === "Marble") await oldSearch;
    try {
      await route.fulfill({ json: { items: [product(1, `${search} study`)], total: 1, next_cursor: null } });
    } finally {
      if (search === "Marble") oldSearchSettled();
    }
  });

  await page.goto("/catalog");
  const search = page.getByRole("textbox", { name: "Search products by name" });
  const requested = page.waitForRequest((request) => new URL(request.url()).searchParams.get("q") === "Marble");
  await search.fill("Marble");
  await requested;
  await search.fill("Bronze");
  await expect(page.getByRole("link", { name: /Bronze study/ })).toBeVisible();
  releaseOldSearch();
  await settled;
  await expect(page.getByRole("link", { name: /Marble study/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Bronze study/ })).toBeVisible();
});

test("waits for Retry-After before retrying a rate-limited search", async ({ page }) => {
  const attempts: number[] = [];
  await page.route("**/api/assets?*", (route) => {
    const search = new URL(route.request().url()).searchParams.get("q");
    if (search) {
      attempts.push(Date.now());
      if (attempts.length === 1) {
        return route.fulfill({
          status: 429,
          headers: { "Retry-After": "2", "Access-Control-Expose-Headers": "Retry-After" },
          json: { error: { code: "rate_limited", message: "Please retry later." } },
        });
      }
    }
    return route.fulfill({
      json: { items: [product(1, search || "Studio study")], total: 1, next_cursor: null },
    });
  });

  await page.goto("/catalog");
  await expect(page.getByRole("link", { name: /Studio study/ })).toBeVisible();
  await page.getByRole("textbox", { name: "Search products by name" }).fill("Linen study");
  await expect(page.getByRole("link", { name: /Linen study/ })).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[1] - attempts[0]).toBeGreaterThanOrEqual(2_000);
});

test("reserves space while the catalog, thumbnails and next page are loading", async ({ page }) => {
  const initial = Promise.withResolvers<void>();
  const thumbnail = Promise.withResolvers<void>();
  const nextPage = Promise.withResolvers<void>();
  const items = Array.from({ length: 30 }, (_, index) => product(index));

  await page.route("**/api/assets?*", async (route) => {
    const second = new URL(route.request().url()).searchParams.get("cursor") === "offset-30";
    await (second ? nextPage.promise : initial.promise);
    return route.fulfill({ json: {
      items: second ? [product(30)] : items, total: 31, next_cursor: second ? null : "offset-30",
    } });
  });
  await page.route("**/img/assets/0.png", async (route) => {
    await thumbnail.promise;
    await route.fallback();
  });

  await page.goto("/catalog", { waitUntil: "domcontentloaded" });
  const grid = page.getByRole("list", { name: "Products" });
  const placeholderCards = grid.locator("li[aria-hidden=true]");
  await expect(placeholderCards).toHaveCount(10);
  await expect(page.getByRole("textbox", { name: "Search products by name" })).toBeVisible();
  await expect(placeholderCards.first()).toBeVisible();
  const size = await placeholderCards.first().locator('[data-slot="skeleton"]').first().boundingBox();

  initial.resolve();
  const cards = grid.getByRole("link");
  await expect(cards).toHaveCount(30);
  const firstImage = cards.first().locator("img");
  await expect(firstImage).toHaveAttribute("fetchpriority", "high");
  await expect(firstImage).toHaveAttribute("loading", "eager");
  await expect(cards.nth(5).locator("img")).toHaveAttribute("loading", "lazy");
  const placeholder = cards.first().locator('[data-slot="skeleton"]');
  await expect(placeholder).toBeVisible();
  expect(await placeholder.boundingBox()).toEqual(size);

  thumbnail.resolve();
  await expect(placeholder).toHaveCount(0);
  await cards.last().scrollIntoViewIfNeeded();
  await expect(placeholderCards.first()).toBeVisible();
  await expect(cards).toHaveCount(30);
  nextPage.resolve();
  await expect(cards).toHaveCount(31);
  await expect(cards.last()).toContainText("Studio print 30");
  await expect(grid).toHaveAttribute("aria-busy", "false");
});

test("catalog cards align project and action rows across desktop, tablet and mobile", async ({ page }) => {
  const items = Array.from({ length: 10 }, (_, index) => product(index));
  items[0].name = "Stella composition in walnut and polished brass";
  items[1].project = "Riverside Studios and Atelier North";
  items[1].status = "review";
  await page.route("**/api/assets?*", (route) => route.fulfill({ json: cursorResponse(items, null) }));
  await page.goto("/catalog");
  const list = page.getByRole("list", { name: "Products" });
  await expect(list.getByRole("link")).toHaveCount(items.length);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height, columns] of [[1440, 900, 5], [1280, 720, 5], [768, 1024, 3], [390, 844, 2], [320, 640, 2]]) {
    await page.setViewportSize({ width, height });
    const positions = await list.getByRole("link").evaluateAll((links) => links.map((link) => {
      const project = link.querySelector("p")!;
      const footer = project.nextElementSibling!;
      const status = footer.firstElementChild!;
      const statusText = document.createRange();
      statusText.selectNodeContents(status);
      return {
        top: link.getBoundingClientRect().top,
        project: project.getBoundingClientRect().top,
        action: footer.lastElementChild!.getBoundingClientRect().top,
        gap: footer.lastElementChild!.getBoundingClientRect().left - statusText.getBoundingClientRect().right,
      };
    }));
    const firstRow = positions.filter((card) => card.top === positions[0].top);
    expect(firstRow, `columns at ${width}px`).toHaveLength(columns);
    for (const card of firstRow) {
      expect(card.project).toBeCloseTo(firstRow[0].project, 0);
      expect(card.action).toBeCloseTo(firstRow[0].action, 0);
      expect(card.gap).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
