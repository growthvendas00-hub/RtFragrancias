import { expect, test } from "@playwright/test";

const savedItem = { id: "existing", slug: "asad", name: "Asad", brand: "Lattafa", model: "EDP", size: "100 ml", quantity: 1, unitPrice: 300 };

test("existing customers can edit every quantity, use the buttons, reload and share the right total", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript((item) => {
    if (!localStorage.getItem("rt-imports-cart")) localStorage.setItem("rt-imports-cart", JSON.stringify([item]));
  }, savedItem);
  await page.goto("/carrinho");
  const quantity = page.getByRole("spinbutton", { name: "Quantidade de Asad", exact: true });
  await expect(quantity).toHaveValue("1");
  await page.getByRole("button", { name: "Aumentar quantidade de Asad" }).click();
  await expect(quantity).toHaveValue("2");
  await expect(page.locator(".cart-total")).toHaveText(/600,00/);
  await quantity.fill("");
  await expect(quantity).toHaveValue("");
  await quantity.pressSequentially("3");
  await expect(quantity).toHaveValue("3");
  await expect(page.locator(".cart-total")).toHaveText(/900,00/);
  for (const value of [2, 4, 5, 6, 7, 8, 9]) {
    await quantity.fill(String(value));
    await quantity.press("Tab");
    await expect(quantity).toHaveValue(String(value));
    await expect(page.locator(".cart-total")).toHaveText(new RegExp((value * 300).toLocaleString("pt-BR", { minimumFractionDigits: 2 }).replace(/\./g, "\\.")));
  }
  await quantity.fill("");
  await quantity.press("Tab");
  await expect(quantity).toHaveValue("9");
  await quantity.fill("99");
  await quantity.press("Tab");
  await expect(quantity).toHaveValue("10");
  await expect(page.getByRole("button", { name: "Aumentar quantidade de Asad" })).toBeDisabled();
  await page.getByRole("button", { name: "Diminuir quantidade de Asad" }).click();
  await expect(quantity).toHaveValue("9");
  await quantity.fill("2");
  await quantity.press("Tab");
  await page.reload();
  await expect(quantity).toHaveValue("2");
  expect(await page.evaluate(() => localStorage.getItem("rt-imports-cart"))).toContain("Asad");
  await expect(page.getByRole("link", { name: "Enviar pedido no WhatsApp" })).toHaveCount(0);
  await page.getByRole("button", { name: "Finalizar pedido" }).click();
  await expect(page.getByText("Revise seu pedido")).toBeVisible();
  const href = await page.getByRole("link", { name: "Enviar pedido no WhatsApp" }).getAttribute("href");
  const url = new URL(href!);
  expect(url.hostname).toBe("wa.me");
  expect(url.pathname).toBe("/5528999482887");
  const message = url.searchParams.get("text")!;
  expect(message).toContain("Rt Imports");
  expect(message).toContain("Quantidade: 2");
  expect(message).toMatch(/Total estimado: R\$\s*600,00/);
  expect(message).not.toContain("undefined");
  expect(errors).toEqual([]);
});

test("product quantity and repeated additions stay consistent with the cart", async ({ page }) => {
  await page.goto("/produto/oud-royale");
  const quantity = page.getByRole("spinbutton", { name: "Quantidade", exact: true });
  await quantity.fill("");
  await quantity.pressSequentially("2");
  await page.getByRole("button", { name: "Adicionar à sacola", exact: true }).click();
  await expect(page.getByText("Produto adicionado à sacola", { exact: true })).toBeVisible();
  await page.goto("/carrinho");
  await expect(page.getByRole("spinbutton", { name: "Quantidade de Oud Royale" })).toHaveValue("2");
  await expect(page.locator(".cart-total")).toHaveText(/604,00/);
  await page.goto("/produto/oud-royale");
  await page.getByRole("spinbutton", { name: "Quantidade", exact: true }).fill("9");
  await page.getByRole("button", { name: "Adicionar à sacola", exact: true }).click();
  await expect(page.getByText("Limite de 10 unidades atingido para esta opção.")).toBeVisible();
  await page.goto("/carrinho");
  await expect(page.getByRole("spinbutton", { name: "Quantidade de Oud Royale" })).toHaveValue("10");
  await expect(page.locator(".cart-total")).toHaveText(/3\.020,00/);
});

test("public, legal and login screens use only the Rt Imports store identity", async ({ page }) => {
  for (const route of ["/", "/carrinho", "/produto/oud-royale", "/privacidade", "/termos-de-uso", "/entrega", "/trocas-e-devolucoes", "/admin/login", "/vendedor/login"]) {
    await page.goto(route);
    await expect(page).toHaveTitle(/Rt Imports/);
    const logos = page.getByRole("img", { name: "Rt Imports", exact: true });
    await expect(logos.first()).toBeVisible();
    for (const image of await logos.all()) expect(decodeURIComponent((await image.getAttribute("src"))!)).toContain("rt-imports");
  }
});

for (const width of [320, 390, 768, 1440]) {
  test(`cart controls and branding fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript((item) => localStorage.setItem("rt-imports-cart", JSON.stringify([item])), savedItem);
    await page.goto("/carrinho");
    await expect(page.getByRole("spinbutton", { name: "Quantidade de Asad" })).toHaveValue("1");
    await page.getByRole("button", { name: "Aumentar quantidade de Asad" }).click();
    await expect(page.locator(".cart-total")).toHaveText(/600,00/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/cart-rt-imports-${width}.png`, fullPage: true });
  });
}

test("admin settings and the storefront use the same logo and sales number", async ({ page }) => {
  test.skip(Boolean(process.env.PLAYWRIGHT_BASE_URL), "Local isolated settings only");
  await page.goto("/admin/configuracoes");
  await expect(page.locator("input[name=brandName]")).toHaveValue("Rt Imports");
  await expect(page.locator("input[name=whatsapp]")).toHaveValue("5528999482887");
  await expect(page.locator("input[name=logoUrl]")).toHaveValue("/brand/rt-imports.png");
  await expect(page.locator(".rt-admin img")).toHaveAttribute("alt", "Rt Imports");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const banner = page.locator(".rt-hero img");
  await expect(banner).toHaveAttribute("src", "/brand/oud.webp");
  await expect.poll(() => banner.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole("link", { name: "Atendimento pelo WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/5528999482887\?/);
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.locator("#rt-nav")).toBeVisible();
});
