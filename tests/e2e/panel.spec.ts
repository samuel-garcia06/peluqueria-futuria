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
// Usuarios propios del panel (e2e-13…18): cada tamaño de pantalla tiene los suyos.
const clienta = (info: { project: { name: string } }, n: 0 | 1 | 2): Usuario => ({
  email: `e2e-${13 + n * 2 + (movil(info) ? 1 : 0)}@example.com`,
  password: usuarioPara(info as never, 1).password,
});
const nombreDe = (u: Usuario) => `Cliente E2E ${/^e2e-(\d+)@/.exec(u.email)![1]}`;

async function entrarAlPanel(page: Page) {
  await entrar(page, administradora());
  await expect(page).toHaveURL(/\/admin$/); // directa al calendario, sin pasar por la cuenta
  await expect(page.getByRole("navigation", { name: "Vista" })).toBeVisible();
}

/** La ficha abierta junto al calendario. */
const abierta = (page: Page) => page.locator(".panel-lateral");

/** En el móvil la lista sube al pulsar la barra de abajo; en grande está siempre a la vista. */
async function verPorConfirmar(page: Page, info: { project: { name: string } }) {
  if (movil(info)) await page.getByRole("button", { name: /^Por confirmar/ }).click();
  await expect(page.locator("#por-confirmar")).toBeVisible();
}

/** Una cita en el calendario: su nombre empieza por la hora y acaba por el estado. */
const enCalendario = (page: Page, quien: string, hora = "", estado = "") =>
  page
    .locator(".rejilla")
    .getByRole("link", { name: new RegExp(`^${hora}.*${quien},.*${estado}$`) });

test.describe("acceso", () => {
  test("un visitante que entra en /admin va a entrar y no recibe nada del panel", async ({
    page,
  }) => {
    const respuesta = await page.request.get("/admin/citas", { maxRedirects: 0 });
    expect(respuesta.status()).toBe(307);
    expect(respuesta.headers().location).toContain("/entrar?siguiente=%2Fadmin%2Fcitas");
    expect(await respuesta.text()).not.toMatch(/Próxima cita|Por confirmar|Cliente E2E/);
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
      "/admin?vista=mes",
      `/admin?vista=dia&fecha=${dias[12]}`,
      "/admin?q=Cliente",
      "/admin/citas?vista=lista",
      "/admin/servicios",
      "/admin/horario",
      "/admin/datos",
    ]) {
      const html = await (await page.request.get(ruta)).text();
      expect(html, ruta).not.toMatch(
        /Próxima cita|Por confirmar|Ver canceladas|Horario semanal|Nuevo servicio|Cambiar contraseña|· Panel|Horario y cierres|Servicios y precios|Calendario/,
      );
      expect(html, ruta).not.toContain(nombreDe(clienta(info, 1)));
      expect(html, ruta).not.toMatch(/6110000\d\d/);
    }
    // La dirección antigua tampoco delata adónde ha ido el panel.
    await page.goto("/admin/citas");
    await expect(page.getByRole("heading", { name: "Aquí no hay nada que cortar." })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/citas$/);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Aquí no hay nada que cortar." })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Vista" })).toHaveCount(0);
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

  await page.goto(`/admin?vista=dia&fecha=${dia}`);
  const [hora1, hora2] = [h1, h2].map((h) => h!.replace(/^0/, ""));
  await expect(enCalendario(page, nombreDe(u))).toHaveCount(2);

  await enCalendario(page, nombreDe(u), hora1, "por confirmar").click();
  const ficha = abierta(page).filter({ hasText: nombreDe(u) });
  await expect(ficha).toContainText(hora1!);
  await expect(ficha).toContainText("Por confirmar");
  await ficha.getByRole("button", { name: "Confirmar cita" }).click();
  await expect(ficha).toContainText("Confirmada");
  await expect(enCalendario(page, nombreDe(u), hora1, ", confirmada")).toBeVisible();

  // Con Escape se cierra la ficha y el foco vuelve a su cita.
  await page.keyboard.press("Escape");
  await expect(abierta(page)).toHaveCount(0);
  await expect(enCalendario(page, nombreDe(u), hora1)).toBeFocused();

  await enCalendario(page, nombreDe(u), hora1).click();
  await expect(ficha).toContainText("Confirmada");
  await enCalendario(page, nombreDe(u), hora2).click();
  // La hora no basta para saber que ya es la segunda: la primera termina cuando empieza esta.
  await expect(ficha).toContainText("Por confirmar");
  await expect(ficha).toContainText(hora2!);
  const dialogo = page.getByRole("dialog", { name: "¿Cancelar esta cita?" });
  // Una confirmación a medias no pasa a otra cita: al volver a la primera, se cierra.
  await ficha.getByRole("button", { name: "Cancelar cita" }).click();
  await expect(dialogo).toBeVisible();
  await page.goBack();
  await expect(ficha).toContainText("Confirmada");
  await expect(dialogo).toBeHidden();
  await page.goForward();
  await expect(ficha).toContainText("Por confirmar");
  await expect(dialogo).toBeHidden();

  await ficha.getByRole("button", { name: "Cancelar cita" }).click();
  await expect(dialogo).toContainText(nombreDe(u));
  await expect(dialogo.getByRole("button", { name: "No, mantenerla" })).toBeFocused();
  await dialogo.getByRole("button", { name: "Sí, cancelar" }).click();
  await expect(dialogo).toBeHidden();
  await expect(ficha).toContainText("Cancelada");
  await expect(ficha.getByRole("button", { name: "Cancelar cita" })).toHaveCount(0);

  // Cancelada: deja de ocupar el calendario, salvo que se pidan las canceladas.
  await expect(enCalendario(page, nombreDe(u), hora2)).toHaveCount(0);
  await page.getByRole("link", { name: /^Ver canceladas/ }).click();
  await expect(enCalendario(page, nombreDe(u), hora2, "cancelada")).toBeVisible();
});

test("citas de 15 minutos seguidas: se pulsan, se buscan y se confirman desde la lista", async ({
  page,
}, info) => {
  const barba = await servicioPorNombre("Arreglo de barba");
  const dia = (await diasConHuecosApi((await servicioPorNombre("Corte hombre")).id))[15];
  const [h1, h2] = movil(info) ? ["10:00", "10:15"] : ["12:00", "12:15"];
  const [a, b] = [clienta(info, 0), clienta(info, 1)];
  await reservarPorApi(a, barba.id, instanteEn(dia, h1, ZONA));
  await reservarPorApi(b, barba.id, instanteEn(dia, h2, ZONA));

  await entrarAlPanel(page);
  await page.goto(`/admin?vista=semana&fecha=${dia}`);
  const cajas = [];
  for (const [quien, hora] of [
    [a, h1],
    [b, h2],
  ] as const) {
    const caja = await enCalendario(page, nombreDe(quien), hora).boundingBox();
    expect(caja!.height).toBeGreaterThanOrEqual(24); // WCAG 2.2: tamaño mínimo para pulsar
    cajas.push(caja!);
  }
  expect(cajas[0]!.y + cajas[0]!.height).toBeLessThanOrEqual(cajas[1]!.y);

  // Por teléfono, con espacios, como lo diría la clienta.
  const buscador = page.getByRole("searchbox", { name: "Buscar por nombre o teléfono" });
  const numero = /^e2e-(\d+)@/.exec(a.email)![1]!.padStart(2, "0");
  if (movil(info)) await page.getByRole("button", { name: "Buscar una cita" }).click();
  await buscador.fill(`611 000 0${numero}`);
  await buscador.press("Enter");
  const resultados = page.getByRole("region", { name: /«611 000 0\d\d»/ });
  await expect(
    resultados.getByRole("link", { name: new RegExp(nombreDe(a)) }).first(),
  ).toBeVisible();
  await expect(resultados).not.toContainText(nombreDe(b));

  await page.goto("/admin");
  await verPorConfirmar(page, info);
  const boton = page
    .locator("#por-confirmar")
    .getByRole("button", { name: new RegExp(`${nombreDe(b)}, .*, a las ${h2}$`) });
  await boton.click();
  await expect(boton).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /^Por confirmar/ })).toBeFocused();
});

test("si el servidor no contesta, la cita vuelve a su estado y se explica", async ({
  page,
}, info) => {
  const corte = await servicioPorNombre("Corte hombre");
  const dia = (await diasConHuecosApi(corte.id))[15];
  const u = clienta(info, 2);
  await reservarPorApi(u, corte.id, instanteEn(dia, movil(info) ? "18:00" : "19:00", ZONA));
  await entrarAlPanel(page);
  await page.goto(`/admin?vista=dia&fecha=${dia}`);
  await enCalendario(page, nombreDe(u), "", "por confirmar").click();
  await expect(abierta(page).getByRole("link", { name: /^WhatsApp/ })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/34611\d{6}$/,
  );

  // La petición se queda a medias: el cambio ya se ve, y al fallar se deshace.
  let cortar = () => {};
  const espera = new Promise<void>((listo) => (cortar = listo));
  await page.route("**/admin**", async (ruta) => {
    if (ruta.request().method() !== "POST") return ruta.continue();
    await espera;
    await ruta.abort();
  });
  await abierta(page).getByRole("button", { name: "Confirmar cita" }).click();
  await expect(enCalendario(page, nombreDe(u), "", ", confirmada")).toBeVisible();
  cortar();
  await expect(enCalendario(page, nombreDe(u), "", "por confirmar")).toBeVisible();
  await expect(abierta(page)).toContainText("No se ha guardado");
  await expect(abierta(page).getByRole("button", { name: "Confirmar cita" })).toBeVisible();
});

test("apuntar una cita por teléfono pulsando un hueco: se ve, se busca y se cancela", async ({
  page,
}, info) => {
  const corte = await servicioPorNombre("Corte hombre");
  const dia = (await diasConHuecosApi(corte.id))[13];
  const hora = movil(info) ? "11:00" : "12:30";
  const nombre = `Llamada ${info.project.name}`;

  await entrarAlPanel(page);
  await page.goto(`/admin?vista=dia&fecha=${dia}`);
  // Con el botón se abre sin hora; al pulsar el calendario se pone la del hueco.
  await page.locator("[data-apuntar]:visible").click();
  const formulario = page.getByRole("form", { name: "Apuntar cita" });
  await expect(formulario.getByLabel("Día")).toHaveValue(dia);
  await formulario.getByRole("button", { name: "Guardar cita" }).click();
  await expect(formulario).toContainText("Elige un servicio.");
  await page.keyboard.press("Escape");
  await expect(formulario).toHaveCount(0);

  await page.goto(`/admin?vista=dia&fecha=${dia}&apuntar=1&hora=${hora}`);
  await formulario.getByLabel("Nombre").fill(nombre);
  await formulario.getByLabel("Teléfono").fill(movil(info) ? "633 00 00 01" : "633 00 00 02");
  await formulario.locator("label", { hasText: "Corte hombre" }).click();
  await expect(page.locator(".borrador")).toContainText(nombre);
  await expect(formulario).toContainText(`De ${hora} a `);
  await formulario.getByRole("button", { name: "Guardar cita" }).click();

  await expect(abierta(page)).toContainText(nombre);
  await expect(abierta(page)).toContainText("Confirmada");
  await expect(enCalendario(page, nombre, hora, "confirmada")).toHaveCount(1);
  await expect(page.locator(".borrador")).toHaveCount(0);
  // Ese hueco ya no se ofrece para apuntar otra.
  await page.goto(`/admin?vista=dia&fecha=${dia}&apuntar=1&hora=${hora}`);
  await expect(formulario).toContainText("A esa hora no se puede. Elige otra.");

  await page.goto(`/admin?q=${encodeURIComponent(nombre)}`);
  await expect(page.getByRole("link", { name: new RegExp(nombre) }).first()).toBeVisible();
});

test("pulsar un rato libre del calendario abre el formulario a esa hora", async ({
  page,
}, info) => {
  const corte = await servicioPorNombre("Corte hombre");
  const dia = (await diasConHuecosApi(corte.id))[18];
  await entrarAlPanel(page);
  await page.goto(`/admin?vista=dia&fecha=${dia}`);
  const huecos = page.locator(".huecos");
  await expect(huecos).toBeVisible();
  const caja = (await huecos.boundingBox())!;
  await huecos.click({ position: { x: caja.width / 2, y: caja.height * 0.3 } });
  await expect(page).toHaveURL(/apuntar=1&hora=\d+%3A(00|15|30|45)/);
  const formulario = page.getByRole("form", { name: "Apuntar cita" });
  await expect(formulario).toBeVisible();
  await expect(page.locator(".borrador")).toBeAttached();
  await expect(formulario.getByRole("alert")).toHaveCount(0);
  expect(await formulario.getByLabel("Hora").inputValue()).not.toBe("");
  expect(info.errors).toHaveLength(0);
});

test("la vista y el día van en la dirección: Atrás, recargar y enlaces antiguos", async ({
  page,
}, info) => {
  await entrarAlPanel(page);
  const titulo = page.getByRole("heading", { level: 1 });

  // En el móvil la semana enseña el día elegido, con una tira para cambiar.
  const [esta, otra] = movil(info)
    ? ["Miércoles, 30 de diciembre", "Miércoles, 6 de enero"]
    : ["28 de diciembre a 3 de enero", "4 a 10 de enero"];
  const seLee = (texto: string) => expect(titulo.getByText(texto)).toBeVisible();
  await page.goto("/admin?vista=semana&fecha=2026-12-30");
  await seLee(esta!);
  await page.getByRole("link", { name: "Semana siguiente" }).click();
  await seLee(otra!);
  await page.reload();
  await seLee(otra!);
  await page.goBack();
  await seLee(esta!);

  // Un festivo entre semana no parece un día libre, y desde el mes se llega a él.
  await page.goto("/admin?vista=mes&fecha=2027-10-01");
  await page.getByRole("link", { name: /12 de octubre, cerrado, fiesta nacional/i }).click();
  await expect(titulo).toContainText("Martes, 12 de octubre");
  await expect(page.getByText("Fiesta Nacional de España")).toBeVisible();

  await page.goto("/admin/citas?vista=semana&fecha=2027-01-05");
  await expect(page).toHaveURL(/\/admin\?vista=semana&fecha=2027-01-05$/);
  await seLee(movil(info) ? "Martes, 5 de enero" : "4 a 10 de enero");
});

test("desde Ajustes se llega a servicios y horario, y se vuelve", async ({ page }) => {
  await entrarAlPanel(page);
  await page.getByRole("button", { name: "Ajustes" }).click();
  await page.getByRole("link", { name: "Horario y cierres" }).click();
  await expect(page.getByRole("heading", { name: "Horario y cierres", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver la web" })).toBeHidden(); // menú cerrado
  await page.getByRole("link", { name: "Volver al calendario" }).click();
  await expect(page.getByRole("navigation", { name: "Vista" })).toBeVisible();
});

test("la administradora no pasa por «Mi cuenta» y cambia sus datos en Ajustes", async ({
  page,
}, info) => {
  await entrarAlPanel(page);
  await page.goto("/cuenta");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("navigation", { name: "Vista" })).toBeVisible();

  await page.getByRole("button", { name: "Ajustes" }).click();
  await page.getByRole("link", { name: "Mi nombre y teléfono" }).click();
  await expect(page.getByRole("heading", { name: "Mis datos", level: 1 })).toBeVisible();
  // Las dos pantallas comparten cuenta: solo una guarda, para no pisarse.
  if (movil(info)) return;
  const nombre = page.getByLabel("Nombre", { exact: true });
  const anterior = await nombre.inputValue();
  await nombre.fill("Administradora Nueva");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Datos guardados.")).toBeVisible();
  await page.reload();
  await expect(nombre).toHaveValue("Administradora Nueva");
  await nombre.fill(anterior);
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Datos guardados.")).toBeVisible();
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
  // los de las demás pruebas (reserva.spec usa del 0 al 9; este archivo, 12, 14, 15, 16 y 17).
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
  await page.goto(`/admin?vista=dia&fecha=${dia}`);
  await expect(enCalendario(page, nombreDe(u), "10:00", "por confirmar")).toBeVisible();
  await expect(page.getByText("Formación")).toBeVisible();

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
