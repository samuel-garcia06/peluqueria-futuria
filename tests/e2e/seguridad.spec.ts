import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { entrar, hayDatosLocales, usuarioPara } from "./soporte";

test.skip(!hayDatosLocales, "Necesita Supabase local: npm run test:e2e");

// Identificador público de cada Server Action: cualquiera puede sacarlo del código que recibe
// el navegador y llamarla con un POST, sin pasar por la web.
type Manifiesto = { node: Record<string, { exportedName?: string }> };
function idAccion(nombre: string) {
  const { node } = JSON.parse(
    readFileSync(".next/server/server-reference-manifest.json", "utf8"),
  ) as Manifiesto;
  const id = Object.keys(node).find((clave) => node[clave]!.exportedName === nombre);
  if (!id) throw new Error(`No existe la acción ${nombre}`);
  return id;
}

const llamar = (page: Page, accion: string, datos: unknown, cabeceras = {}) =>
  page.request.post("/reservar", {
    headers: {
      "Next-Action": idAccion(accion),
      "Content-Type": "text/plain;charset=UTF-8",
      Accept: "text/x-component",
      Origin: "http://localhost:3100",
      ...cabeceras,
    },
    data: JSON.stringify([datos]),
  });

test("todas las respuestas llevan cabeceras de seguridad", async ({ request }) => {
  for (const ruta of [
    "/",
    "/entrar",
    "/admin",
    "/api/huecos?servicio=1&fecha=2027-01-12",
    "/nada",
  ]) {
    const cabeceras = (await request.get(ruta, { maxRedirects: 0 })).headers();
    expect(cabeceras["content-security-policy"], ruta).toContain("frame-ancestors 'none'");
    expect(cabeceras["x-content-type-options"], ruta).toBe("nosniff");
    expect(cabeceras["x-frame-options"], ruta).toBe("DENY");
    expect(cabeceras["referrer-policy"], ruta).toBeTruthy();
    expect(cabeceras["permissions-policy"], ruta).toContain("camera=()");
    expect(cabeceras["x-powered-by"], ruta).toBeUndefined();
  }
});

test("la política de contenido no bloquea nada de la web", async ({ page }, info) => {
  const bloqueos: string[] = [];
  page.on("console", (m) => {
    if (/Content Security Policy|violates the following/i.test(m.text())) bloqueos.push(m.text());
  });
  // Se espera a una señal de cada página, no a que calle la red: Turnstile nunca la suelta.
  await page.goto("/reservar?servicio=1"); // calendario: pide datos a /api
  await expect(page.locator("button[data-fecha]:not([disabled])").first()).toBeVisible();
  await page.goto("/registro");
  await expect(page.locator("[name=cf-turnstile-response]")).toHaveValue(/.+/);
  await page.goto("/");
  await page.locator("#galeria button").first().click(); // el visor anima con Motion
  await expect(page.getByRole("dialog")).toBeVisible();
  await entrar(page, usuarioPara(info, 1)); // Turnstile y Supabase Auth
  await page.goto("/cuenta");
  await expect(page.getByRole("heading", { name: /Hola,/ })).toBeVisible();
  expect(bloqueos).toEqual([]);
});

test("un enlace trucado no saca de la web al iniciar sesión", async ({ page }, info) => {
  for (const truco of ["/.//otra-web.example/robar", "/a/..//otra-web.example"]) {
    await page.context().clearCookies();
    await page.goto(`/entrar?siguiente=${encodeURIComponent(truco)}`);
    const usuario = usuarioPara(info, 1);
    await page.getByLabel("Email").fill(usuario.email);
    await page.getByLabel("Contraseña", { exact: true }).fill(usuario.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/localhost:3100\/cuenta$/);
    // Y con la sesión ya iniciada, tampoco en la redirección del servidor.
    await page.goto(`/entrar?siguiente=${encodeURIComponent(truco)}`);
    await expect(page).toHaveURL(/localhost:3100\/cuenta$/);
  }
});

test("una clienta que llama a las acciones del panel recibe «sin permiso»", async ({
  page,
}, info) => {
  await entrar(page, usuarioPara(info, 1));
  const cita = "8f4b2c1e-3d5a-4b6c-9e7f-0a1b2c3d4e5f";
  const periodo = { inicio: "2027-01-01T00:00:00Z", fin: "2027-03-01T00:00:00Z" };
  const acciones: [string, unknown][] = [
    ["cambiarEstadoCita", { citaId: cita, estado: "confirmada" }],
    ["apuntarCita", { servicioId: 1, inicio: periodo.inicio, nombre: "x", telefono: "600000000" }],
    ["crearServicio", { nombre: "x", categoria: "x", precioCentimos: 0, duracionMinutos: 15 }],
    ["actualizarServicio", { id: 1, precioCentimos: 0 }],
    ["cambiarActivoServicio", { id: 1, activo: false }],
    ["reordenarServicios", { ids: [1, 2] }],
    ["crearFranja", { diaSemana: 7, apertura: "09:00", cierre: "10:00" }],
    ["actualizarFranja", { id: 1, diaSemana: 1, apertura: "09:00", cierre: "10:00" }],
    ["eliminarFranja", { id: 1 }],
    ["crearCierre", periodo],
    ["citasAfectadasPorCierre", periodo],
    ["eliminarCierre", { id: 1 }],
  ];
  for (const [accion, datos] of acciones) {
    const texto = await (await llamar(page, accion, datos)).text();
    expect(texto, accion).toContain("sin_permiso");
    expect(texto, accion).not.toContain('"ok":true');
  }
});

test("otra web no puede lanzar acciones con la sesión de la clienta (CSRF)", async ({
  page,
}, info) => {
  await entrar(page, usuarioPara(info, 1));
  const perfil = { nombre: "Atacada", telefono: "600999999" };
  const ajena = await llamar(page, "actualizarMiPerfil", perfil, {
    Origin: "https://otra-web.example",
  });
  expect(ajena.ok()).toBe(false);
  await page.goto("/cuenta");
  await expect(page.getByLabel("Nombre")).not.toHaveValue("Atacada");
  // Además, las cookies de sesión no viajan en peticiones POST desde otras webs.
  const sesion = (await page.context().cookies()).filter((c) => c.name.startsWith("sb-"));
  expect(sesion.length).toBeGreaterThan(0);
  for (const cookie of sesion) expect(cookie.sameSite).toBe("Lax");
});

test("las páginas con datos personales no se guardan en cachés compartidas", async ({
  page,
}, info) => {
  await entrar(page, usuarioPara(info, 1));
  for (const ruta of ["/cuenta", "/reservar", "/entrar"]) {
    const respuesta = await page.request.get(ruta, { maxRedirects: 0 });
    expect(respuesta.headers()["cache-control"] ?? "no-store", ruta).toMatch(/no-store/);
  }
});
