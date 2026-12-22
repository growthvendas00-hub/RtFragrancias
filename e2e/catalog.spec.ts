import { expect, test } from "@playwright/test";

test("catalog shows the 100 ml price, searches all products and filters families", async ({ page }) => {
  await page.goto("/#perfumes");
  const firstCard = page.locator(".catalog-cell").first();
  await expect(firstCard).toContainText("100 ml");
  await expect(firstCard).toContainText(/R\$\s*302,00/);
  await expect(firstCard).not.toContainText("A partir de");

  await page.getByRole("button", { name: "Orientais", exact: true }).click();
  await expect(page.locator(".catalog-cell")).toHaveCount(2);
  await expect(page).toHaveURL(/categoria=Orientais/);
  await page.getByRole("searchbox", { name: "Buscar perfume" }).fill("Asad");
  await expect(page.locator(".catalog-cell")).toHaveCount(1);
  await expect(page.locator(".catalog-cell")).toContainText("Asad");
  await page.getByRole("searchbox", { name: "Buscar perfume" }).fill("nenhum perfume assim");
  await expect(page.getByText("Nenhum perfume encontrado", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Limpar filtros", exact: true }).click();
  await expect(page.locator(".catalog-cell")).toHaveCount(6);
});

test("view selection survives reload and browser back restores filters", async ({ page }) => {
  await page.goto("/#perfumes");
  await page.getByRole("button", { name: "Lista", exact: true }).click();
  await expect(page.locator(".catalog-grid")).toHaveClass(/catalog-grid--list/);
  await page.reload();
  await expect(page.getByRole("button", { name: "Lista", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Frescos", exact: true }).click();
  await expect(page.locator(".catalog-cell")).toHaveCount(1);
  await page.goBack();
  await expect(page.locator(".catalog-cell")).toHaveCount(6);
  await expect(page.getByRole("button", { name: "Lista", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Compacta", exact: true }).click();
  await expect(page.locator(".catalog-grid")).toHaveClass(/catalog-grid--compact/);
});

test("product opens with the same 100 ml price and can be added to the order", async ({ page }) => {
  await page.goto("/produto/oud-royale");
  await expect(page.getByRole("combobox", { name: "Volume", exact: true })).toHaveValue("100 ml");
  await expect(page.getByRole("combobox", { name: "Concentração", exact: true })).toHaveValue("EDT");
  await page.getByRole("button", { name: "Adicionar ao pedido", exact: true }).click();
  await expect(page.getByRole("button", { name: "Adicionado!", exact: true })).toBeVisible();
  await page.goto("/carrinho");
  await expect(page.getByText("Oud Royale", { exact: true })).toBeVisible();
  await expect(page.getByText(/100 ml/).first()).toBeVisible();
  await expect(page.getByText(/302,00/).first()).toBeVisible();
});

for (const width of [320, 390, 768, 1440]) {
  test(`catalog and light footer fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/#perfumes");
    await expect(page.locator(".catalog-cell")).toHaveCount(6);
    const columns = await page.locator(".catalog-grid").evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(width <= 620 ? 2 : width <= 900 ? 3 : 4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.locator(".catalog-section").screenshot({ path: `test-results/catalog-section-${width}.png` });
    await page.screenshot({ path: `test-results/catalog-${width}.png`, fullPage: true });
    await page.getByRole("button", { name: "Lista", exact: true }).click();
    await expect(page.locator(".catalog-grid")).toHaveClass(/catalog-grid--list/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const footer = page.locator(".site-footer");
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.getByRole("link", { name: "Privacidade", exact: true })).toBeVisible();
    expect(await footer.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(250, 248, 245)");
    await footer.screenshot({ path: `test-results/footer-${width}.png` });
    expect(errors).toEqual([]);
  });
}
