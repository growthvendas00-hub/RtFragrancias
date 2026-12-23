import { expect, test } from "@playwright/test";

test("shopping stays on the home screen and preserves filters", async ({ page }) => {
  test.skip(Boolean(process.env.PLAYWRIGHT_BASE_URL), "Local fixture");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "Explorar perfumes" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("button", { name: "Orientais", exact: true }).click();
  await expect(page.locator(".catalog-cell")).toHaveCount(2);
  await page.getByRole("link", { name: "Ver Oud Royale" }).click();
  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  await panel.getByRole("spinbutton", { name: "Quantidade", exact: true }).fill("2");
  await panel.getByRole("button", { name: "Adicionar ao pedido", exact: true }).click();
  await expect(panel.locator(".cart-total")).toHaveText(/604,00/);
  await expect(panel.getByRole("link", { name: "Enviar pedido no WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa.me\/5528999482887\?/);
  await panel.getByRole("link", { name: "Continuar comprando" }).click();
  await expect(panel).toHaveCount(0);
  await expect(page.locator(".catalog-cell")).toHaveCount(2);
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "Privacidade", exact: true }).click();
  await expect(panel.getByRole("heading", { name: "Política de Privacidade" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
});
