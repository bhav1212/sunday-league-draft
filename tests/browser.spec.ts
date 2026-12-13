import { test, expect } from "@playwright/test";
test("real roster can be drafted, exported and recorded exactly once per date", async ({
	page,
}) => {
	await page.goto("/");
	await page
		.locator("#roster")
		.fill("Pine;4;keeper\nBeech;2;field\nHawk;4;keeper\nFinch;3;field");
	await page.locator("#draft").click();
	await expect(page.locator("#a li")).toHaveCount(2);
	await expect(page.locator("#b li")).toHaveCount(2);
	const dl = page.waitForEvent("download");
	await page.locator("#sheet").click();
	expect((await dl).suggestedFilename()).toBe("team-sheet.txt");
	await page.locator("#played").click();
	await page.reload();
	await page.locator("summary").click();
	await expect(page.locator("#count")).toContainText("1 recorded");
});
