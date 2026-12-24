import { expect, test } from "@playwright/test";
import { newUsername, registerAs } from "./sign-in";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});

test("keeps each person's boards apart in one browser", async ({ page }, testInfo) => {
  const somchai = newUsername();
  await registerAs(page, somchai, testInfo);
  await page.getByLabel("New board").fill("Private plans");
  await page.getByRole("button", { name: "Create board" }).click();
  await page.getByRole("link", { name: "Private plans" }).click();
  await expect(page.getByRole("heading", { name: "Private plans" })).toBeVisible();
  const hisBoard = page.url();
  await page.getByRole("link", { name: "All boards" }).click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/login");

  // Without leaving the page, so anything cached would still be there.
  await registerAs(page, newUsername(), testInfo);

  await expect(page.getByText("Name it below to create your first board.")).toBeVisible();
  await expect(page.getByText("Private plans")).toHaveCount(0);
  await expect(page.getByText(somchai)).toHaveCount(0);
  await page.goto(hisBoard);
  await expect(page.getByText("This board does not exist")).toBeVisible();
});

test("logs in again and refuses a wrong password", async ({ page }, testInfo) => {
  const username = newUsername();
  await registerAs(page, username, testInfo);
  await page.getByRole("button", { name: "Log out" }).click();

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("not my password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("The username or password is wrong")).toBeVisible();

  await page.getByLabel("Password").fill(testInfo.config.metadata.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText(username)).toBeVisible();
});

test("updates my other tabs when I log out", async ({ page, context }, testInfo) => {
  await registerAs(page, newUsername(), testInfo);
  await page.getByLabel("New board").fill("Private plans");
  await page.getByRole("button", { name: "Create board" }).click();
  await page.getByRole("link", { name: "Private plans" }).click();
  await expect(page.getByLabel("New column")).toBeVisible();
  const otherTab = await context.newPage();
  await otherTab.goto("/");

  await otherTab.getByRole("button", { name: "Log out" }).click();

  await expect(page).toHaveURL("/login");
  await expect(page.getByText("Private plans")).toHaveCount(0);
});
