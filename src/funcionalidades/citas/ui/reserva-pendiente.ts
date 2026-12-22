// La elección de la reserva se guarda en el navegador cuando hay que entrar o crear la
// cuenta para confirmar. Así, al volver (también desde el enlace del correo de confirmación,
// que no puede llevar parámetros), la elección sigue ahí. Caduca a las 24 horas.

const CLAVE = "reserva-pendiente";
const CADUCIDAD = 24 * 60 * 60 * 1000;

export type Eleccion = { servicio: number; dia?: string; hora?: string };

export function guardarEleccion(eleccion: Eleccion) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...eleccion, guardada: Date.now() }));
  } catch {
    // Navegación privada o almacenamiento lleno: la URL ya lleva la elección.
  }
}

/** Texto guardado tal cual (para useSyncExternalStore, que necesita un valor estable). */
export function eleccionGuardadaCruda(): string | null {
  try {
    return localStorage.getItem(CLAVE);
  } catch {
    return null;
  }
}

export function interpretarEleccion(cruda: string | null, ahora: number): Eleccion | null {
  try {
    const guardada = JSON.parse(cruda ?? "null") as (Eleccion & { guardada: number }) | null;
    if (!guardada || ahora - guardada.guardada > CADUCIDAD) return null;
    if (!Number.isInteger(guardada.servicio)) return null;
    return { servicio: guardada.servicio, dia: guardada.dia, hora: guardada.hora };
  } catch {
    return null;
  }
}

export function borrarEleccion() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento no hay nada que borrar.
  }
}
