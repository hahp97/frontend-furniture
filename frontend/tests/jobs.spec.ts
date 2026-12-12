import { expect, product, test } from "./fixtures";

function snapshot(jobId: string, status: string, progress: number) {
  return { job_id: jobId, status, progress, created_at: "2026-01-01T00:00:00Z", error: null };
}

test("accepts each submission once and retains completed and cancelled jobs", async ({ page }) => {
  const asset = product(1, "Walnut print");
  await page.route("**/api/assets?*", (route) => route.fulfill({
    json: { items: [asset], total: 1, next_cursor: null },
  }));

  let submitted = 0;
  let acceptFirst!: () => void;
  const firstResponse = new Promise<void>((resolve) => { acceptFirst = resolve; });
  await page.route("**/api/jobs", async (route) => {
    expect(route.request().method()).toBe("POST");
    const number = ++submitted;
    if (number === 1) await firstResponse;
    await route.fulfill({ status: 202, json: { job_id: `job_${number}` } });
  });

  await page.route("**/api/jobs/*/events", (route) => {
    const id = new URL(route.request().url()).pathname.split("/")[3];
    const job = id === "job_1" ? snapshot(id, "done", 100) : snapshot(id, "running", 42);
    return route.fulfill({
      contentType: "text/event-stream",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: `retry: 60000\nevent: status\ndata: ${JSON.stringify(job)}\n\n`,
    });
  });
  await page.route("**/api/jobs/job_2/cancel", (route) => {
    expect(route.request().method()).toBe("POST");
    return route.fulfill({ json: snapshot("job_2", "cancelled", 42) });
  });

  await page.goto("/catalog");
  await page.getByRole("link", { name: /Walnut print/ }).click();
  await expect(page.getByRole("heading", { name: "Walnut print" })).toBeVisible();

  const create = page.getByRole("button", { name: "Create job", exact: true });
  await create.dblclick();
  await expect(page.getByRole("button", { name: "Creating…" })).toBeDisabled();
  await expect.poll(() => submitted).toBe(1);
  acceptFirst();
  await expect(page.getByText("Job created", { exact: true })).toBeVisible();
  await expect(create).toBeEnabled();

  await create.click();
  await expect.poll(() => submitted).toBe(2);
  await expect(create).toBeEnabled();
  await page.getByRole("link", { name: "View jobs" }).click();

  const history = page.getByRole("list", { name: "Job history" });
  const completed = history.getByRole("listitem").filter({ hasText: "job_1" });
  const cancellable = history.getByRole("listitem").filter({ hasText: "job_2" });
  await expect(completed).toContainText("Completed");
  await expect(completed).toContainText("100%");
  await expect(cancellable).toContainText("In progress");
  await expect(cancellable).toContainText("42%");
  await cancellable.getByRole("button", { name: "Cancel job" }).click();
  await expect(page.getByText("Job cancelled", { exact: true })).toBeVisible();
  await expect(cancellable).toContainText("Cancelled");
  await expect(history.getByRole("button", { name: "Cancel job" })).toHaveCount(0);

  await page.reload();
  await expect(completed).toContainText("Completed");
  await expect(cancellable).toContainText("Cancelled");
  await expect(history.getByRole("listitem")).toHaveCount(2);
});
