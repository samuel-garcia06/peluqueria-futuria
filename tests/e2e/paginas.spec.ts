import { expect, test } from "@playwright/test";

for (const [ruta, titulo] of [
  ["/aviso-legal", "Aviso legal"],
  ["/privacidad", "Política de privacidad"],
  ["/cookies", "Política de cookies"],
] as const) {
  test(`${titulo}: se ve y avisa de que es un borrador`, async ({ page }) => {
    await page.goto(ruta);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
    await expect(page.getByText("Borrador pendiente de revisión")).toBeVisible();
  });
}

test("una dirección que no existe muestra la página 404 con el estilo de la web", async ({
  page,
}) => {
  const respuesta = await page.goto("/esto-no-existe");
  expect(respuesta?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("nada que cortar");
  await expect(page.getByRole("link", { name: "Ir a la portada" })).toBeVisible();
});

test("robots.txt, sitemap e imagen para compartir están publicados", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Disallow: /admin");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("/aviso-legal");

  const imagen = await request.get("/opengraph-image.jpg");
  expect(imagen.headers()["content-type"]).toBe("image/jpeg");
});

test("la portada declara los datos del salón para buscadores", async ({ page }) => {
  await page.goto("/");
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const datos = JSON.parse(json ?? "{}");
  expect(datos["@type"]).toBe("HairSalon");
  expect(datos.openingHoursSpecification.length).toBeGreaterThan(0);
});
