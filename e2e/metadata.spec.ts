import { expect, test } from "@playwright/test";

test("WhatsApp crawler receives the Rt Imports brand in the initial HTML for the shared catalog URL", async ({ request }) => {
  const response = await request.get("/?visualizacao=compact", { headers: { "User-Agent": "facebookexternalhit/1.1" } });
  expect(response.ok()).toBe(true);
  const html = await response.text();
  const head = html.split("</head>")[0];
  expect(head).toContain("<title>Rt Imports — Perfumaria</title>");
  expect(head).toContain('property="og:title" content="Rt Imports — Perfumaria árabe e importada"');
  expect(head).toContain('property="og:site_name" content="Rt Imports"');
  expect(head).toContain('name="twitter:title" content="Rt Imports — Perfumaria árabe e importada"');
});

test("shared products keep their own title and image with the Rt Imports store name", async ({ request }) => {
  const response = await request.get("/produto/oud-royale", { headers: { "User-Agent": "facebookexternalhit/1.1" } });
  expect(response.ok()).toBe(true);
  const head = (await response.text()).split("</head>")[0];
  expect(head).toContain("<title>Oud Royale | Rt Imports</title>");
  expect(head).toContain('property="og:title" content="Oud Royale | Rt Imports"');
  expect(head).toContain('name="twitter:title" content="Oud Royale | Rt Imports"');
  expect(head).toContain('property="og:image"');
});
