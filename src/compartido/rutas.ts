import type { Route } from "next";

// Rutas de la web en un solo sitio.
export const RUTAS = {
  inicio: "/",
  reservar: "/reservar",
  cuenta: "/cuenta",
  contrasena: "/cuenta/contrasena",
  entrar: "/entrar",
  registro: "/registro",
  recuperar: "/recuperar",
  avisoLegal: "/aviso-legal",
  privacidad: "/privacidad",
  cookies: "/cookies",
  panel: "/admin",
  panelCitas: "/admin/citas",
  panelServicios: "/admin/servicios",
  panelHorario: "/admin/horario",
} as const satisfies Record<string, Route>;

/** Enlace a la reserva con el servicio ya elegido. */
export const reservarServicio = (id: number) => `/reservar?servicio=${id}` as Route;

export const citaConfirmada = (id: string) => `/reservar/confirmada?cita=${id}` as Route;

export const calendarioCita = (id: string) => `/cuenta/citas/${id}/calendario` as Route;

/** Entrar o registrarse y volver después a `siguiente`. */
export const conVuelta = (base: "/entrar" | "/registro", siguiente: string) =>
  `${base}?siguiente=${encodeURIComponent(siguiente)}` as Route;

// Precarga desactivada en los enlaces a /cuenta: es una página con sesión (no se puede
// preparar de antemano igual para todos) y sin sesión solo redirige a /entrar.
export const SIN_PRECARGA = { prefetch: false } as const;

/**
 * Devuelve `valor` solo si es una ruta de esta web (empieza por «/», no por «//» ni «/\»,
 * y no cambia de dominio al interpretarla). Si no, `porDefecto`. Evita que un enlace
 * malicioso como /entrar?siguiente=https://otra-web.example lleve fuera tras iniciar sesión.
 * Se comprueba también el resultado: «/.//otra-web.example» parece interna, pero al quitarle
 * los puntos queda «//otra-web.example», que el navegador entiende como otra web.
 */
export function rutaInterna(
  valor: string | null | undefined,
  porDefecto: string = RUTAS.cuenta,
): Route {
  if (!valor || !valor.startsWith("/") || valor.startsWith("//") || valor.startsWith("/\\")) {
    return porDefecto as Route;
  }
  const base = "http://interno.invalid";
  const url = URL.parse(valor, base);
  if (!url || url.origin !== base || url.pathname.startsWith("//")) return porDefecto as Route;
  // Ya comprobado que es una ruta de esta web; el tipo Route no puede saberlo de antemano.
  return `${url.pathname}${url.search}${url.hash}` as Route;
}

/**
 * Destino tras abrir el enlace de un correo. Supabase manda la dirección completa
 * (https://web/reservar); solo se acepta si es de esta misma web.
 */
export function rutaDeVuelta(
  valor: string | null,
  origen: string,
  porDefecto: string = RUTAS.cuenta,
): Route {
  const url = valor ? URL.parse(valor, origen) : null;
  if (!url || url.origin !== origen) return porDefecto as Route;
  return rutaInterna(`${url.pathname}${url.search}${url.hash}`, porDefecto);
}

/** Vista de citas del panel con sus filtros (solo los que tienen valor). */
export function rutaCitasPanel(filtros: Record<string, string | undefined>): Route {
  const parametros = new URLSearchParams(
    Object.entries(filtros).filter((par): par is [string, string] => !!par[1]),
  );
  const consulta = parametros.toString();
  return `/admin/citas${consulta ? `?${consulta}` : ""}` as Route;
}

/** Primer valor de un parámetro de la URL (Next da string, lista o nada). */
export const primerValor = (valor: string | string[] | undefined) =>
  Array.isArray(valor) ? valor[0] : valor;
