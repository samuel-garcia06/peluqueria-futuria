import type { Route } from "next";

// Rutas de la web en un solo sitio. Las de reserva, cuenta y entrada se crean en las
// Partes 6 y 7; hasta entonces el tipo no las conoce y se fuerzan con «as Route».
export const RUTAS = {
  inicio: "/",
  reservar: "/reservar" as Route,
  cuenta: "/cuenta" as Route,
  avisoLegal: "/aviso-legal" as Route,
  privacidad: "/privacidad" as Route,
  cookies: "/cookies" as Route,
} as const;

/** Enlace a la reserva con el servicio ya elegido. */
export const reservarServicio = (id: number) => `/reservar?servicio=${id}` as Route;

// Precarga desactivada en los enlaces a /reservar y /cuenta: son páginas con sesión (no se
// pueden preparar de antemano para todos) y, hasta la Parte 6, ni siquiera existen.
export const SIN_PRECARGA = { prefetch: false } as const;
