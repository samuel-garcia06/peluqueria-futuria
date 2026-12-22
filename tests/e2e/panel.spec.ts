import { expect, test, type Page } from "@playwright/test";
import { instanteEn } from "@/funcionalidades/citas/logica/fechas";
import {
  administradora,
  diasConHuecosApi,
  entrar,
  hayDatosLocales,
  reservarPorApi,
  servicioPorNombre,
  usuarioPara,
  type Usuario,
} from "./soporte";

test.skip(!hayDatosLocales, "Necesita Supabase local: npm run test:e2e");

const ZONA = "Europe/Madrid";
const movil = (info: { project: { name: string } }) => info.project.name === "movil";
// Usuarios propios del panel (e2e-13…16): cada tamaño de pantalla tiene los suyos.
const clienta = (info: { project: { name: string } }, n: 0 | 1): Usuario => ({
  email: `e2e-${13 + n * 2 + (movil(info) ? 1 : 0)}@example.com`,
  password: usuarioPara(info as never, 1).password,
});
const nombreDe = (u: Usuario) => `Cliente E2E ${/^e2e-(\d+)@/.exec(u.email)![1]}`;

async function entrarAlPanel(page: Page) {
  await entrar(page, administradora());
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Hoy", level: 1 })).toBeVisible();
}

test.describe("acceso", () => {
  test("un visitante que entra en /admin va a entrar y no recibe nada del panel", async ({
    page,
  }) => {
    const respuesta = await page.request.get("/admin/citas", { maxRedirects: 0 });
    expect(respuesta.status()).toBe(307);
    expect(respuesta.headers().location).toContain("/entrar?siguiente=%2Fadmin%2Fcitas");
    expect(await respuesta.text()).not.toMatch(/Agenda|Por confirmar|Cliente E2E/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/entrar\?siguiente=%2Fadmin/);
  });

  test("una clienta que entra en /admin no ve el panel ni recibe sus datos", async ({
    page,
  }, info) => {
    // Una cita de otra persona que el panel enseñaría.
    const corte = await servicioPorNombre("Corte hombre");
    const dias = await diasConHuecosApi(corte.id);
    await reservarPorApi(
      clienta(info, 1),
      corte.id,
      instanteEn(dias[12], movil(info) ? "11:00" : "11:30", ZONA),
    );

    await entrar(page, usuarioPara(info, 1));
    for (const ruta of [
      "/admin",
      "/admin/citas?vista=lista",
      "/admin/servicios",
      "/admin/horario",
    ]) {
      const html = await (await page.request.get(ruta)).text();
      expect(html, ruta).not.toMatch(/Agenda de hoy|Por confirmar|Horario semanal|Nuevo servicio/);
      expect(html, ruta).not.toContain(nombreDe(clienta(info, 1)));
      expect(html, ruta).not.toMatch(/6110000\d\d/);
    }
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Aquí no hay nada que cortar." })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Panel" })).toHaveCount(0);
  });
});

test("confirmar y cancelar una cita", async ({ page }, info) => {
  const corte = await servicioPorNombre("Corte hombre");
  const dia = (await diasConHuecosApi(corte.id))[14];
  const u = clienta(info, 0);
  const [h1, h2] = movil(info) ? ["18:00", "18:30"] : ["19:00", "19:30"];
  await reservarPorApi(u, corte.id, instanteEn(dia, h1, ZONA));
  await reservarPorApi(u, corte.id, instanteEn(dia, h2, ZONA));

  await entrarAlPanel(page);
  // Las solicitudes nuevas aparecen nada más entrar.
  await expect(page.locator("#por-confirmar")).toContainText(nombreDe(u));

  await page.goto(`/admin/citas?vista=dia&fecha=${dia}`);
  const suyas = page.getByRole("article").filter({ hasText: nombreDe(u) });
  await expect(suyas).toHaveCount(2);

  const primera = suyas.nth(0);
  await expect(primera).toContainText(h1.replace(/^0/, ""));
  await expect(primera).toContainText("Por confirmar");
  await primera.getByRole("button", { name: "Confirmar" }).click();
  await expect(primera).toContainText("Confirmada");

  const segunda = suyas.nth(1);
  await segunda.getByRole("button", { name: "Cancelar" }).click();
  const dialogo = page.getByRole("dialog", { name: "¿Cancelar esta cita?" });
  await expect(dialogo).toContainText(nombreDe(u));
  await expect(dialogo.getByRole("button", { name: "No, mantenerla" })).toBeFocused();
  await dialogo.getByRole("button", { name: "Sí, cancelar" }).click();
  await expect(dialogo).toBeHidden();
  await expect(segunda).toContainText("Cancelada");
  await expect(segunda.getByRole("button", { name: "Cancelar" })).toHaveCount(0);
});

test("crear un servicio y desactivarlo: la web pública lo refleja", async ({ page }, info) => {
  const nombre = `Servicio de prueba ${info.project.name} ${Date.now() % 100_000}`;
  await entrarAlPanel(page);
  await page.goto("/admin/servicios");
  await page.getByRole("button", { name: "Nuevo servicio" }).click();
  const formulario = page.getByRole("form", { name: "Nuevo servicio" });
  await formulario.getByLabel("Nombre").fill(nombre);
  await formulario.getByLabel("Categoría").fill("Pruebas");
  await formulario.getByLabel("Precio (€)").fill("19,50");
  await formulario.getByLabel("Duración").selectOption({ label: "45 min" });
  await formulario.getByRole("button", { name: "Crear servicio" }).click();
  await expect(page.getByRole("status").filter({ hasText: "creado" })).toBeVisible();
  const fila = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: nombre }) });
  await expect(fila).toContainText("19,50");

  await page.goto("/");
  await expect(page.locator("#servicios")).toContainText(nombre);

  await page.goto("/admin/servicios");
  const interruptor = page.getByRole("switch", { name: new RegExp(nombre) });
  await expect(interruptor).toHaveAttribute("aria-checked", "true");
  await interruptor.click();
  await expect(interruptor).toHaveAttribute("aria-checked", "false");

  await page.goto("/");
  await expect(page.locator("#servicios")).not.toContainText(nombre);
});

test("bloquear un día: avisa de sus citas sin cancelarlas y deja de ofrecerse", async ({
  page,
}, info) => {
  const corte = await servicioPorNombre("Corte hombre");
  // Días contados desde el principio y los bloqueados, los últimos: bloquear uno no mueve
  // los de las demás pruebas (reserva.spec usa del 0 al 9; este archivo, 12, 14, 16 y 17).
  const dia = (await diasConHuecosApi(corte.id))[movil(info) ? 17 : 16];
  const u = clienta(info, 1);
  await reservarPorApi(u, corte.id, instanteEn(dia, "10:00", ZONA));

  await entrarAlPanel(page);
  await page.goto("/admin/horario");
  const formulario = page.getByRole("form", { name: "Bloquear días u horas" });
  await formulario.getByLabel("Desde").fill(dia);
  await formulario.getByLabel("Motivo").fill("Formación");
  await formulario.getByRole("button", { name: "Bloquear" }).click();

  await expect(formulario.getByRole("alert")).toContainText("Hay 1 cita en ese tiempo");
  await expect(formulario).toContainText(nombreDe(u));
  await formulario.getByRole("button", { name: "Bloquear igualmente" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Bloqueado" })).toContainText(
    nombreDe(u),
  );

  // La cita sigue en pie…
  await page.goto(`/admin/citas?vista=dia&fecha=${dia}`);
  await expect(page.getByRole("article").filter({ hasText: nombreDe(u) })).toContainText(
    "Por confirmar",
  );

  // …pero el día ya no se ofrece en la reserva.
  await page.goto(`/reservar?servicio=${corte.id}`);
  const casilla = page.locator(`button[data-fecha="${dia}"]`);
  for (let i = 0; i < 3; i++) {
    await page.locator("button[data-fecha]").first().waitFor(); // que el mes haya cargado
    if (await casilla.count()) break;
    await page.getByRole("button", { name: "Mes siguiente" }).click();
  }
  await expect(casilla).toBeDisabled();
});
