import { expect, test, type Page } from "@playwright/test";
import { newUsername, registerAs } from "./sign-in";

const column = (page: Page, name: string) => page.getByRole("region", { name });
const card = (page: Page, title: string) => page.getByRole("button", { name: title, exact: true });

async function addColumn(page: Page, name: string) {
  await page.getByLabel("New column").fill(name);
  await page.getByRole("button", { name: "Add column" }).click();
  await expect(column(page, name)).toBeVisible();
}

async function addCard(page: Page, columnName: string, title: string) {
  const target = column(page, columnName);
  await target.getByLabel("New card").fill(title);
  await target.getByRole("button", { name: "Add", exact: true }).click();
  await expect(target.getByText(title)).toBeVisible();
}

const isSaved = (page: Page) => page.waitForResponse((response) => response.url().endsWith("/move"));

test.beforeEach(async ({ page }, testInfo) => {
  await page.goto("/login");
  await registerAs(page, newUsername(), testInfo);
  await page.getByLabel("New board").fill("Work");
  await page.getByRole("button", { name: "Create board" }).click();
  await page.getByRole("link", { name: "Work" }).click();
  await addColumn(page, "Todo");
  await addColumn(page, "Done");
});

test("creates a card and moves it with the keyboard", async ({ page }) => {
  await addCard(page, "Todo", "เขียนรายงาน");

  await card(page, "เขียนรายงาน").focus();
  await page.keyboard.press("Space");
  await expect(page.getByText("card เขียนรายงาน is over", { exact: false })).toBeAttached();
  // dnd-kit ignores arrow keys for a few milliseconds while it measures the board.
  await expect(async () => {
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText("card เขียนรายงาน is over column Done.")).toBeAttached({ timeout: 500 });
  }).toPass();
  const saved = isSaved(page);
  await page.keyboard.press("Space");
  await saved;

  await page.reload();
  await expect(column(page, "Done").getByText("เขียนรายงาน")).toBeVisible();
});

test("moves a card with the mouse and keeps the order", async ({ page }) => {
  await addCard(page, "Todo", "First");
  await addCard(page, "Todo", "Second");
  await addCard(page, "Done", "Finished");

  const from = (await card(page, "First").boundingBox())!;
  const to = (await card(page, "Finished").boundingBox())!;
  const saved = isSaved(page);
  await page.mouse.move(from.x + 40, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 60, from.y + 30, { steps: 3 });
  await page.mouse.move(to.x + 40, to.y + to.height - 6, { steps: 10 });
  await page.mouse.up();
  await saved;

  await page.reload();
  await expect(column(page, "Done").getByRole("listitem")).toHaveText(["Finished", "First"]);
  await expect(column(page, "Todo").getByRole("listitem")).toHaveText(["Second"]);
});

test("edits and deletes a card", async ({ page }) => {
  await addCard(page, "Todo", "Draft");

  await card(page, "Draft").click();
  await page.getByLabel("Title").fill("Final");
  await page.getByRole("button", { name: "Save changes" }).click();
  await card(page, "Final").click();
  await page.getByRole("button", { name: "Delete card" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete card" }).click();

  await expect(page.getByText("Final")).toHaveCount(0);
});

test("refuses a card when the column is full", async ({ page }) => {
  await page.getByRole("button", { name: "Todo options" }).click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  await page.getByLabel("Card limit").fill("1");
  await page.getByRole("button", { name: "Save changes" }).click();
  await addCard(page, "Todo", "Only one");
  await expect(column(page, "Todo").getByText("1/1 Full")).toBeVisible();

  await column(page, "Todo").getByLabel("New card").fill("One too many");
  await column(page, "Todo").getByRole("button", { name: "Add", exact: true }).click();

  await expect(page.getByText("This column has reached its card limit")).toBeVisible();
  await expect(column(page, "Todo").getByLabel("New card")).toHaveValue("One too many");
});
