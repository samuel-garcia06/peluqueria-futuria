import { expect, test } from "@playwright/test";
import {
  diaPara,
  elegirDia,
  eleccionDeUrl,
  entrar,
  hayDatosLocales,
  horas,
  otraPersona,
  reservarPorApi,
  tabularHasta,
  usuarioPara,
  aviso,
} from "./soporte";

test.skip(!hayDatosLocales, "Necesita Supabase local: npm run test:e2e");

const resumen = (page: import("@playwright/test").Page) =>
  page.getByRole("region", { name: "Resumen de tu cita" }).filter({ visible: true }).first();

test("reservar desde un servicio con la sesión iniciada, en menos de 30 segundos", async ({
  page,
}, info) => {
  await entrar(page, usuarioPara(info, 1));
  await page.goto("/");
  const inicio = Date.now();
  const servicio = page.locator("#servicios a[href*='/reservar?servicio=']").first();
  const nombre = (await servicio.locator("span").first().textContent())!.trim();
  await servicio.click();

  await expect(page.getByRole("heading", { name: "Elige día y hora" })).toBeVisible();
  await expect(resumen(page)).toContainText(nombre);
  await elegirDia(page, diaPara(info, 0));
  await horas(page).first().click();

  await expect(page.getByRole("heading", { name: "Revisa y confirma" })).toBeVisible();
  for (const dato of ["Servicio", "Duración", "Precio", "Día", "Hora"]) {
    await expect(resumen(page)).toContainText(dato);
  }
  await expect(resumen(page)).not.toContainText("Sin elegir");
  await page.getByRole("button", { name: "Confirmar cita" }).click();

  await expect(page).toHaveURL(/\/reservar\/confirmada\?cita=/);
  expect(Date.now() - inicio).toBeLessThan(30_000);
  await expect(page.getByRole("heading", { name: "Cita solicitada" })).toBeVisible();
  await expect(page.getByText("Pendiente de confirmar")).toBeVisible();
  await expect(page.getByRole("region", { name: "Detalles de la cita" })).toContainText(nombre);

  // «Añadir al calendario» descarga un .ics de esa cita.
  const ics = await page.request.get(
    (await page.getByRole("link", { name: "Añadir al calendario" }).getAttribute("href"))!,
  );
  expect(ics.headers()["content-type"]).toContain("text/calendar");
  expect(await ics.text()).toContain(nombre);

  // Otra reserva sin recargar: el asistente empieza de cero, no se queda en «Reservando…».
  await page.getByRole("link", { name: "Ver mis citas" }).click();
  await page.getByRole("link", { name: "Reservar otra cita" }).click();
  await expect(page.getByRole("heading", { name: "Elige el servicio" })).toBeVisible();
  await expect(page.getByText("Reservando…")).toHaveCount(0);
});

test("reservar sin sesión: se entra al confirmar y la elección sigue ahí", async ({
  page,
}, info) => {
  await page.goto("/reservar");
  await page.getByRole("button", { name: /Corte hombre/ }).click();
  await elegirDia(page, diaPara(info, 1));
  await horas(page).first().click();
  const elegido = eleccionDeUrl(page);
  const textoResumen = await resumen(page).textContent();

  await page.getByRole("link", { name: "Entrar y confirmar" }).click();
  await expect(page).toHaveURL(/\/entrar\?siguiente=/);
  const usuario = usuarioPara(info, 2);
  await page.getByLabel("Email").fill(usuario.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(usuario.password);
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page.getByRole("heading", { name: "Revisa y confirma" })).toBeVisible();
  expect(eleccionDeUrl(page)).toEqual(elegido);
  await expect(resumen(page)).toHaveText(textoResumen!);
  await page.getByRole("button", { name: "Confirmar cita" }).click();
  await expect(page.getByRole("heading", { name: "Cita solicitada" })).toBeVisible();
});

test("si alguien ocupa el hueco antes de confirmar, se explica y se ofrecen otros", async ({
  page,
}, info) => {
  await entrar(page, usuarioPara(info, 3));
  await page.goto("/reservar");
  await page.getByRole("button", { name: /Corte hombre/ }).click();
  await elegirDia(page, diaPara(info, 2));
  await horas(page).first().click();
  const elegido = eleccionDeUrl(page);
  const horaTomada = await resumen(page)
    .getByText(/^\d{1,2}:\d{2}$/)
    .textContent();

  await reservarPorApi(otraPersona(info), elegido.servicio, elegido.hora);
  await page.getByRole("button", { name: "Confirmar cita" }).click();

  await expect(aviso(page)).toContainText("Ese hueco se acaba de ocupar");
  await expect(page.getByRole("heading", { name: "Elige día y hora" })).toBeVisible();
  // Servicio y día se conservan; la hora ocupada ya no se ofrece.
  await expect(resumen(page)).toContainText("Corte hombre");
  expect(eleccionDeUrl(page).dia).toBe(elegido.dia);
  await expect(horas(page).first()).toBeVisible();
  await expect(horas(page).filter({ hasText: new RegExp(`^${horaTomada}$`) })).toHaveCount(0);

  await horas(page).first().click();
  await page.getByRole("button", { name: "Confirmar cita" }).click();
  await expect(page.getByRole("heading", { name: "Cita solicitada" })).toBeVisible();
});

test("al volver a la portada y elegir otro servicio, la reserva empieza con ese", async ({
  page,
}) => {
  await page.goto("/");
  const servicios = page.locator("#servicios a[href*='/reservar?servicio=']");
  const nombre = async (i: number) =>
    (await servicios.nth(i).locator("span").first().textContent())!.trim();
  const primero = await nombre(0);
  const segundo = await nombre(1);

  await servicios.nth(0).click();
  await expect(resumen(page)).toContainText(primero);
  await page.locator("header a[href='/']").first().click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  await servicios.nth(1).click();
  await expect(page.getByRole("heading", { name: "Elige día y hora" })).toBeVisible();
  await expect(resumen(page)).toContainText(segundo);
  await expect(resumen(page)).not.toContainText(primero);
});

test("cancelar una cita desde Mi cuenta, con confirmación", async ({ page }, info) => {
  const usuario = usuarioPara(info, 4);
  await entrar(page, usuario);
  await page.goto("/reservar");
  await page.getByRole("button", { name: /Corte hombre/ }).click();
  await elegirDia(page, diaPara(info, 3));
  await horas(page).first().click();
  await page.getByRole("button", { name: "Confirmar cita" }).click();
  await expect(page.getByRole("heading", { name: "Cita solicitada" })).toBeVisible();

  await page.getByRole("link", { name: "Ver mis citas" }).click();
  const proximas = page.getByRole("region", { name: "Próximas citas" });
  await expect(proximas.getByText("Pendiente de confirmar")).toHaveCount(1);
  await proximas.getByRole("button", { name: /Cancelar cita/ }).click();

  const dialogo = page.getByRole("dialog", { name: "¿Cancelar esta cita?" });
  await expect(dialogo).toBeVisible();
  await expect(dialogo.getByRole("button", { name: "No, mantenerla" })).toBeFocused();
  await dialogo.getByRole("button", { name: "Sí, cancelar" }).click();

  await expect(dialogo).toBeHidden();
  await expect(proximas.getByText("No tienes ninguna cita pendiente.")).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Citas pasadas y canceladas" })
      .getByText("Cancelada", { exact: true }),
  ).toBeVisible();
});

test("todo el recorrido se puede hacer solo con teclado", async ({ page, isMobile }, info) => {
  test.skip(isMobile, "El teclado se prueba en ordenador");
  const usuario = usuarioPara(info, 5);

  await page.goto("/entrar");
  await tabularHasta(page, page.getByLabel("Email"));
  await page.keyboard.type(usuario.email);
  await page.keyboard.press("Tab");
  await page.keyboard.type(usuario.password);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cuenta/);

  await page.goto("/");
  await tabularHasta(page, page.locator("#servicios a[href*='/reservar?servicio=']").first());
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Elige día y hora" })).toBeVisible();

  // Entra en el calendario con Tab y se mueve con las flechas.
  const libres = page.locator("button[data-fecha]:not([disabled])");
  await expect(libres.first()).toBeVisible();
  await tabularHasta(page, page.locator("button[data-fecha][tabindex='0']"));
  for (let i = 0; i < diaPara(info, 4); i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");

  await tabularHasta(
    page,
    page
      .getByRole("group", { name: /^(Mañana|Tarde)$/ })
      .getByRole("button")
      .first(),
  );
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Revisa y confirma" })).toBeFocused();

  await tabularHasta(page, page.getByRole("button", { name: "Confirmar cita" }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Cita solicitada" })).toBeVisible();
});
