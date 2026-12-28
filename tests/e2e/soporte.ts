import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { TOKEN_CAPTCHA_PRUEBA } from "../soporte/clientes";

// Ayudas de las pruebas de reserva. Necesitan Supabase local (npm run test:e2e), que crea
// los usuarios e2e-1…e2e-12 y deja sus datos en las variables PRUEBAS_*.

export const hayDatosLocales = !!process.env.PRUEBAS_E2E_PASSWORD;

const variable = (nombre: string) => {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta ${nombre}: lanza las pruebas con npm run test:e2e`);
  return valor;
};

export type Usuario = { email: string; password: string };

/** Usuario propio de cada prueba y tamaño, para que las pruebas en paralelo no se pisen. */
export function usuarioPara(info: TestInfo, numero: number): Usuario {
  const n = info.project.name === "movil" ? numero + 6 : numero;
  return { email: `e2e-${n}@example.com`, password: variable("PRUEBAS_E2E_PASSWORD") };
}

/** Día distinto para cada prueba (posición entre los días con huecos). */
export const diaPara = (info: TestInfo, posicion: number) =>
  info.project.name === "movil" ? posicion + 5 : posicion;

/** Avisos de la página (sin el anunciador de rutas de Next.js, que también es role=alert). */
export const aviso = (page: Page) => page.locator("[role=alert]:not(#__next-route-announcer__)");

export async function entrar(page: Page, usuario: Usuario) {
  await page.goto("/entrar");
  await page.getByLabel("Email").fill(usuario.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(usuario.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).not.toHaveURL(/\/entrar/);
}

// Sin contar hoy: por la tarde se queda sin huecos a mitad de las pruebas y correría un día
// la cuenta de las demás, que acabarían peleándose por la misma hora.
const diasLibres = (page: Page) => {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  return page
    .getByRole("group", { name: /^Días de/ })
    .locator(`button[data-fecha]:not([disabled]):not([data-fecha="${hoy}"])`);
};

/** Elige el día libre número `posicion` (0 = el primero), pasando de mes si hace falta. */
export async function elegirDia(page: Page, posicion: number) {
  let restante = posicion;
  for (let mes = 0; mes < 4; mes++) {
    await expect(diasLibres(page).first()).toBeVisible();
    const cuantos = await diasLibres(page).count();
    if (restante < cuantos) {
      await diasLibres(page).nth(restante).click();
      return;
    }
    restante -= cuantos;
    await page.getByRole("button", { name: "Mes siguiente" }).click();
  }
  throw new Error(`No hay ${posicion + 1} días libres`);
}

export const horas = (page: Page) =>
  page.getByRole("group", { name: /^(Mañana|Tarde)$/ }).getByRole("button");

/** Parámetros de la reserva que hay ahora en la URL. */
export function eleccionDeUrl(page: Page) {
  const url = new URL(page.url());
  return {
    servicio: Number(url.searchParams.get("servicio")),
    dia: url.searchParams.get("dia")!,
    hora: url.searchParams.get("hora")!,
  };
}

/** Otra persona reserva por la API (como haría desde su móvil). */
export async function reservarPorApi(credencial: Usuario, servicioId: number, inicio: string) {
  const db = createClient(
    variable("PRUEBAS_SUPABASE_URL"),
    variable("PRUEBAS_SUPABASE_PUBLISHABLE_KEY"),
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
  const acceso = await db.auth.signInWithPassword({
    ...credencial,
    options: { captchaToken: TOKEN_CAPTCHA_PRUEBA },
  });
  if (acceso.error) throw acceso.error;
  const { data, error } = await db.rpc("reservar_cita", {
    p_servicio_id: servicioId,
    p_inicio: inicio,
  });
  if (error) throw error;
  return data as { id: string };
}

export const otraPersona = (info: TestInfo): Usuario =>
  info.project.name === "movil"
    ? {
        email: variable("PRUEBAS_CLIENTE_B_EMAIL"),
        password: variable("PRUEBAS_CLIENTE_B_PASSWORD"),
      }
    : {
        email: variable("PRUEBAS_CLIENTE_A_EMAIL"),
        password: variable("PRUEBAS_CLIENTE_A_PASSWORD"),
      };

export const buzon = () => variable("PRUEBAS_CORREO_URL");

/** Pulsa Tab hasta que el foco llegue a `destino` (como haría alguien sin ratón). */
export async function tabularHasta(page: Page, destino: Locator, maximo = 80) {
  for (let i = 0; i < maximo; i++) {
    if (await destino.evaluate((el) => el === document.activeElement).catch(() => false)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("El foco no llegó al elemento con el teclado");
}

// ---------- Panel ----------

export const administradora = (): Usuario => ({
  email: variable("PRUEBAS_ADMINISTRADORA_EMAIL"),
  password: variable("PRUEBAS_ADMINISTRADORA_PASSWORD"),
});

const visitanteApi = () =>
  createClient(variable("PRUEBAS_SUPABASE_URL"), variable("PRUEBAS_SUPABASE_PUBLISHABLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

/** Servicio público por su nombre (id y nombre). */
export async function servicioPorNombre(nombre: string) {
  const { data, error } = await visitanteApi()
    .from("servicios")
    .select("id, nombre")
    .eq("nombre", nombre)
    .single();
  if (error) throw error;
  return data;
}

/** Días con huecos de aquí a dos meses, según la base de datos (como el calendario). */
export async function diasConHuecosApi(servicioId: number) {
  const hoy = new Date();
  const fecha = (d: Date) => d.toISOString().slice(0, 10);
  const { data, error } = await visitanteApi().rpc("dias_con_huecos", {
    p_servicio_id: servicioId,
    p_desde: fecha(new Date(hoy.getTime() + 86_400_000)),
    p_hasta: fecha(new Date(hoy.getTime() + 60 * 86_400_000)),
  });
  if (error) throw error;
  return data;
}
