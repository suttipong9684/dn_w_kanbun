import { expect, type Page, type TestInfo } from "@playwright/test";

export const newUsername = () => `user-${crypto.randomUUID().slice(0, 8)}`;

/** Starts at the login page. */
export async function registerAs(page: Page, username: string, { config }: TestInfo) {
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page).toHaveURL("/register");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(config.metadata.password);
  await page.getByLabel("Invite code").fill(config.metadata.inviteCode);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText(username)).toBeVisible();
}
