import { expect, test } from "@playwright/test";

test("la portada carga en español, con el nombre del salón y sin scroll horizontal", async ({
  page,
}) => {
  const errores: string[] = [];
  page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /Reservar/ }).first()).toBeVisible();

  const desborde = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(desborde).toBe(0);
  expect(errores).toEqual([]);
});

test("cada servicio lleva a la reserva con el servicio ya elegido", async ({ page }) => {
  await page.goto("/");
  const servicios = page.locator("#servicios a[href*='/reservar?servicio=']");
  await expect(servicios.first()).toBeVisible();
  expect(await servicios.count()).toBeGreaterThan(3);
  await expect(servicios.first()).toContainText("€");
});

test("el titular se lee una sola vez aunque se pinte en dos colores", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Cercanos en el trato, precisos en la tijera.",
      exact: true,
    }),
  ).toHaveCount(1);
});

test("la carta cambia de categoría y todos los servicios están en el HTML", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const carta = page.locator("#servicios");
  const color = carta.getByRole("button", { name: "Color", exact: true });
  const servicio = carta.getByRole("link", { name: /Color raíz/ });
  await expect(color).toHaveAttribute("aria-expanded", "false");
  await expect(servicio).toBeHidden();

  await color.press("Enter");
  await expect(color).toHaveAttribute("aria-expanded", "true");
  await expect(servicio).toBeVisible();
  await expect(carta.getByRole("link", { name: /Corte hombre/ })).toBeHidden();

  // Para buscadores y para quien no use JavaScript.
  const html = await (await request.get("/")).text();
  for (const nombre of ["Corte hombre", "Lavado y peinado", "Color raíz", "Hidratación profunda"])
    expect(html).toContain(nombre);
});

test("el horario sale de la base de datos y el teléfono se puede pulsar", async ({ page }) => {
  await page.goto("/");
  const visitanos = page.locator("#visitanos");
  await expect(visitanos.getByText(/Abierto ahora|Cerrado/).first()).toBeVisible();
  await expect(visitanos.getByRole("row", { name: /Lunes/ })).toContainText("9:30");
  await expect(visitanos.getByRole("link", { name: "Llamar" })).toHaveAttribute("href", /^tel:/);
  await expect(visitanos.getByRole("link", { name: /Cómo llegar/ })).toHaveAttribute(
    "href",
    /^https:\/\/www\.google\.com\/maps/,
  );
});

test("las opiniones están marcadas como ejemplo", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#opiniones").getByText("Textos de ejemplo.")).toBeVisible();
});

test("el visor de la galería se maneja con teclado y devuelve el foco", async ({ page }) => {
  await page.goto("/");
  const miniatura = page.getByRole("button", { name: /^Ampliar foto/ }).first();
  await miniatura.click();

  const visor = page.getByRole("dialog", { name: "Galería ampliada" });
  await expect(visor).toBeVisible();
  await expect(visor.getByText(/^1 de \d+$/)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(visor.getByText(/^2 de \d+$/)).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(visor.getByText(/^1 de \d+$/)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(visor).toBeHidden();
  await expect(miniatura).toBeFocused();
});

test("el menú de móvil se abre, se cierra con Escape y devuelve el foco", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "El menú desplegable solo aparece en pantallas pequeñas");
  await page.goto("/");
  const abrir = page.getByRole("button", { name: "Menú" });
  await abrir.click();

  const menu = page.getByRole("dialog", { name: "Menú" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("button", { name: "Cerrar menú" })).toBeFocused();
  await expect(menu.getByRole("link", { name: "Servicios" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(abrir).toBeFocused();
});

test("un enlace del menú de móvil lleva a su sección y cierra el menú", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "El menú desplegable solo aparece en pantallas pequeñas");
  await page.goto("/");
  await page.getByRole("button", { name: "Menú" }).click();
  await page.getByRole("dialog", { name: "Menú" }).getByRole("link", { name: "Galería" }).click();
  await expect(page.getByRole("dialog", { name: "Menú" })).toBeHidden();
  await expect(page).toHaveURL(/#galeria$/);
});

test("al pasar de la portada a la reserva, la cabecera deja de flotar transparente", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".heroe").getByRole("link", { name: "Reservar cita" }).click();
  await expect(page.getByRole("heading", { name: "Elige el servicio" })).toBeVisible();
  await expect(page.getByRole("banner")).toHaveCSS("background-color", "rgb(255, 255, 255)");
});
