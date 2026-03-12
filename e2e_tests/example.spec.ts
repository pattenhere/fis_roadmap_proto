import { expect, test } from "@playwright/test";

test("loads v0.5 shell and core interactions", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Galaxy Roadmap v0.5" })).toBeVisible();

  await page.getByRole("button", { name: "Domain Cluster View" }).click();
  await expect(page.getByLabel("Domain cluster view")).toBeVisible();
  await page.locator(".node-link").first().click();
  await page.getByRole("spinbutton", { name: "Business Value" }).fill("9");
  await page.getByRole("button", { name: "Save Metadata" }).click();

  await page.getByRole("button", { name: "Galaxy View" }).click();
  await expect(page.getByLabel("Galaxy roadmap graph")).toBeVisible();

  await page.getByRole("button", { name: "Run Simulator" }).click();
  await expect(page.getByText("Score:")).toBeVisible();

  await page.getByPlaceholder("Scenario name").fill("PW smoke scenario");
  await page.getByRole("button", { name: "Save Scenario" }).click();

  await expect(page.getByLabel("Replay Scenario")).toBeVisible();
});
