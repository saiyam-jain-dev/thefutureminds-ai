import { test, expect } from "@playwright/test";

test.use({
  baseURL: process.env.LOCAL_URL || "http://127.0.0.1:3421",
  launchOptions: { channel: "chrome" },
});
test.setTimeout(90000);
const id = "sr744000167255199";
test("Community link has readable requirements and actions", async ({
  page,
}) => {
  await page.goto("/jobs/" + id);
  const main = page.getByRole("main");
  await expect(main).not.toContainText(/&#|&nbsp;|résumé/i);
  await expect(
    main.getByRole("heading", { name: "Junior Information Security Officer" }),
  ).toBeVisible();
  await expect(
    main.getByRole("listitem").filter({ hasText: "ISO 27001" }).first(),
  ).toBeVisible();
  await expect(
    main.getByRole("link", { name: "Apply at Experian" }),
  ).toHaveAttribute("href", /^https:\/\/jobs.smartrecruiters.com\/Experian\//);
  await main.getByRole("link", { name: /Tailor.*resume/i }).click();
  await expect(page).toHaveURL(/login\?next=.*tailor/, { timeout: 60000 });
});
