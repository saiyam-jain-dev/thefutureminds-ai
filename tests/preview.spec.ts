import { test, expect } from "@playwright/test";
import { problems } from "../src/data/problems";
test.use({
  baseURL: process.env.LOCAL_URL || "http://127.0.0.1:3421",
  launchOptions: { channel: "chrome" },
});
test.setTimeout(150000);
test("Trace to private session with context and editable question", async ({
  page,
}) => {
  await page.goto("/dsa-sheet/walkthrough");
  await page.getByText("Next step").click();
  await expect(page.getByText("Discard the left half")).toBeVisible();
  await page.getByText("Discuss this step").click();
  const text = page.locator("textarea");
  await expect(text).toHaveValue(/Binary search.*Step 2/);
  await text.fill("What about repeated values?");
  await page.getByText("Ask a question", { exact: true }).click();
  await expect(text).toHaveValue("What about repeated values?");
  const link = page.getByText("Continue on WhatsApp");
  const url = new URL((await link.getAttribute("href"))!);
  expect(url.pathname).toBe("/918979803439");
  expect(url.searchParams.get("text")).toContain("What about repeated values?");
  await page.getByText("Book a session").click();
  await page.locator("select").selectOption({ label: "Weekend" });
  expect(decodeURIComponent((await link.getAttribute("href"))!)).toContain(
    "Weekend",
  );
});
test("Job URL, bookmark, employer link, original articles and progress", async ({
  page,
}) => {
  await page.goto("/labs/jobs?jobid=10454438");
  await expect(page).toHaveURL(/jobs\/10454438$/);
  await expect(page.getByText("Apply at Amazon")).toHaveAttribute(
    "href",
    /amazon.jobs/,
  );
  await page.getByRole("link", { name: "All jobs", exact: true }).click();
  await page.getByRole("button", { name: /Save Software/ }).click();
  await page.reload();
  await page.getByText("Saved", { exact: true }).click();
  await expect(page.getByText("Software Dev Engineer I")).toBeVisible();
  await page.goto("/roadmap/ai");
  await page.getByRole("checkbox").first().check();
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await page.goto("/interview-questions");
  await page.locator("summary").first().click();
  await page.getByText("Mark reviewed").first().click();
  await page.reload();
  await expect(page.getByText(/1 of 90/)).toBeVisible();
  await page.goto("/blog");
  await page.getByText("How a hash map", { exact: false }).click();
  await expect(page.locator("pre")).toContainText("Map");
});
test("All reference programs and runner errors", async ({ page }) => {
  page.on("pageerror", (e) => console.log(e.message));
  for (const p of problems) {
    await page.goto("/dsa-sheet/" + p.id);
    const run = async (code: string) => {
      await page.locator("textarea").fill("function solve(x) {" + code + "}");
      await page.getByText("Run tests").click();
      await expect(page.locator("output")).not.toBeEmpty({ timeout: 7500 });
    };
    if (p.id === "total") {
      await run("return -100");
      await expect(page.locator("output")).toContainText("failed");
      await run("while(true){}");
      await expect(page.locator("output")).toContainText("Time limit");
    }
    await run(p.solution);
    await expect(page.locator("output"), p.id).toContainText("Passed all");
  }
  await page.goto("/dsa-sheet");
  await expect(
    page.getByText(problems.length + " / " + problems.length + " solved"),
  ).toBeVisible();
});
test("Browse the library without starting a plan or signing in", async ({
  page,
}) => {
  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main.getByText(/Week 1|mentorship|₹99/i)).toHaveCount(0);
    for (const name of [
      "Roadmaps",
      "Resources",
      "Coding notes",
      "Interview questions",
    ]) {
      await expect(
        main.getByRole("link", { name, exact: true }),
      ).toBeInViewport();
    }
    const search = main.getByRole("searchbox");
    await search.fill("nonsenseletters");
    await expect(main.getByText(/No results/)).toBeVisible();
    await search.fill("values and types");
    await search.press("Enter");
    await expect(page.getByPlaceholder("Find a concept")).toHaveValue(
      "Values and types",
    );
    await expect(page.locator("details")).toHaveCount(1);
  }
  await page.setViewportSize({ width: 390, height: 840 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page
    .getByRole("navigation", { name: "Main" })
    .getByText("Resources")
    .click();
  await expect(page).toHaveURL(/\/resources$/);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Placement planner", exact: true })
    .click();
  await expect(page).toHaveURL(/\/placement-planner$/);
  await expect(page.getByLabel("Career stage")).toBeVisible();
});
test("Viewport sweep", async ({ page }) => {
  const problems: string[] = [];
  for (const route of [
    "/",
    "/placement-planner",
    "/dsa-sheet/walkthrough",
    "/mentorship",
    "/jobs",
    "/jobs/10454438",
    "/jobs/sr744000167255199",
    "/blog",
    "/blog/two-sum-map",
    "/resources",
    "/notes",
    "/aptitude",
    "/quiz",
    "/community",
    "/interview-roadmap",
    "/login",
    "/register",
    "/dsa-sheet/advanced",
    "/roadmap",
    "/roadmap/dsa",
    "/about-us",
    "/interview-questions",
    "/dsa-sheet",
    "/dsa-sheet/locate",
  ]) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    for (const w of [
      320, 360, 390, 412, 480, 620, 768, 820, 1024, 1101, 1280, 1440, 1920,
    ]) {
      await page.setViewportSize({ width: w, height: 860 });
      const issue = await page.evaluate(
        () =>
          document.documentElement.scrollWidth > innerWidth ||
          [...document.querySelectorAll("a,button,h1,select")].some(
            (e) => e.getBoundingClientRect().right > innerWidth + 1,
          ),
      );
      if (issue) problems.push(route + " " + w);
    }
  }
  expect(problems).toEqual([]);
});
test("A graduate can switch plans and return with progress intact", async ({
  page,
}) => {
  await page.goto("/placement-planner");
  await page.getByLabel("Career stage").selectOption({ label: "Graduated" });
  await page.getByRole("button", { name: "6 months" }).click();
  await expect(page.getByText("of 24", { exact: true })).toBeVisible();
  await page
    .getByLabel("I need help with")
    .selectOption({ label: "Getting shortlisted" });
  await page.getByRole("button", { name: "Next week" }).click();
  await page.getByRole("checkbox").first().check();
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await page.getByText("Review my plan").click();
  await expect(page.locator("textarea")).toHaveValue(
    /Graduated.*Getting shortlisted.*Week 2/,
  );
});
test("Local application log retains status and confirms removal", async ({
  page,
}) => {
  await page.goto("/jobs?tab=log");
  await page.getByPlaceholder(/Amazon/).fill("Sample job 1001");
  await page.getByText("Add application").click();
  const status = page.getByLabel("Status of Sample job 1001");
  await status.selectOption({ label: "Interview" });
  await page.reload();
  await expect(status).toHaveValue("Interview");
  await page.getByText("Remove", { exact: true }).click();
  await page.getByText("Confirm removal").click();
  await expect(status).toHaveCount(0);
});

test("Aptitude and coding rounds provide explanations and support retry", async ({
  page,
}) => {
  for (const route of ["/aptitude", "/quiz"]) {
    await page.goto(route);
    await page.getByRole("button", { name: /Start 10 questions/ }).click();
    for (let i = 0; i < 10; i++)
      await page.locator(".round button").first().click();
    await expect(page.locator(".reviewAnswer")).toHaveCount(10);
    await page.getByText("New round", { exact: true }).click();
    await expect(page.getByText(/Last round/)).toBeVisible();
  }
});
test("Notes study, external sheet and session boundary", async ({ page }) => {
  await page.goto("/notes");
  await page.locator("summary").first().click();
  await page.getByText("Mark studied", { exact: true }).first().click();
  await page.reload();
  await expect(page.getByText(/1 \/ 56 studied/)).toBeVisible();
  await page.goto("/dsa-sheet/advanced");
  await expect(page.getByText("400 problems", { exact: true })).toBeVisible();
  await page.getByRole("searchbox").fill("1068");
  await expect(
    page.getByRole("link", { name: /Weird Algorithm/ }),
  ).toHaveAttribute("href", "https://cses.fi/problemset/task/1068/");
  await page.goto("/jobs/10454438/tailor");
  await expect(page).toHaveURL(/login\?next=/);
  await page.getByText("New here?", { exact: false }).click();
  await expect(page.getByLabel("Phone number")).toBeVisible();
  const response = await page.request.post("/api/tailor", { data: {} });
  expect(response.status()).toBe(401);
});
