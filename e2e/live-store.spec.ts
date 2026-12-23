import { expect, test } from "@playwright/test";

test.skip(!process.env.PLAYWRIGHT_BASE_URL, "Requires an explicit production URL.");

test("published store uses the same Rt Imports logo in the cart and sends the edited quantity", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("rt-imports-cart", JSON.stringify([{
      id: "verification", slug: "art-of-wood", name: "Art Of Wood", brand: "Lattafa",
      model: "EDP", size: "100 ml Frasco Original", quantity: 1, unitPrice: 300,
    }]));
  });
  await page.goto("/");
  const storeLogo = await page.locator(".site-header img").getAttribute("src");
  await page.goto("/carrinho");
  await expect(page.locator(".site-header img")).toHaveAttribute("src", storeLogo!);
  await expect(page.locator(".site-footer img")).toHaveAttribute("alt", /Rt Imports/i);
  await page.getByRole("button", { name: "Aumentar quantidade de Art Of Wood" }).click();
  await expect(page.getByRole("spinbutton", { name: "Quantidade de Art Of Wood" })).toHaveValue("2");
  await expect(page.locator(".cart-total")).toHaveText(/600,00/);
  await expect(page.getByRole("link", { name: "Enviar pedido no WhatsApp" })).toHaveCount(0);
  await page.getByRole("button", { name: "Finalizar pedido" }).click();
  await expect(page.getByText("Revise seu pedido")).toBeVisible();
  const href = await page.getByRole("link", { name: "Enviar pedido no WhatsApp" }).getAttribute("href");
  const message = new URL(href!).searchParams.get("text")!;
  expect(message).toContain("Rt Imports");
  expect(message).toContain("Quantidade: 2");
  expect(message).toMatch(/Total estimado: R\$\s*600,00/);
  expect(message).not.toContain("undefined");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/live-rt-imports-cart.png", fullPage: true });
});
