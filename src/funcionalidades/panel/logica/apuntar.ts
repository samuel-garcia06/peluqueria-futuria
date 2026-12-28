import type { Escala, Tramo } from "./rejilla";

// Reglas para ayudar a apuntar una cita. La base de datos las comprueba otra vez al guardar.

export const PASO = 15;

/** Ratos en los que cabe algo: abierto, sin citas activas y desde ahora en adelante. */
export function ratosLibres(abierto: Tramo[], ocupado: Tramo[], desdeMinuto = 0): Tramo[] {
  const inicio = Math.ceil(desdeMinuto / PASO) * PASO;
  return ocupado
    .reduce(
      (quedan, o) =>
        quedan.flatMap((t) =>
          [
            { desde: t.desde, hasta: Math.min(t.hasta, o.desde) },
            { desde: Math.max(t.desde, o.hasta), hasta: t.hasta },
          ].filter((x) => x.hasta > x.desde),
        ),
      abierto,
    )
    .map((t) => ({
      desde: Math.ceil(Math.max(t.desde, inicio) / PASO) * PASO,
      hasta: t.hasta,
    }))
    .filter((t) => t.hasta - t.desde >= PASO);
}

/** Horas de inicio, de 15 en 15 minutos, en las que cabe esa duración. */
export const horasDeInicio = (libres: Tramo[], duracion = PASO) =>
  libres.flatMap((t) =>
    Array.from(
      { length: Math.max(0, Math.floor((t.hasta - t.desde - duracion) / PASO) + 1) },
      (_, i) => t.desde + i * PASO,
    ),
  );

/** Minutos seguidos que quedan libres desde ese momento (0 si está ocupado). */
export const libreDesde = (libres: Tramo[], minuto: number) => {
  const rato = libres.find((t) => t.desde <= minuto && minuto < t.hasta);
  return rato ? rato.hasta - minuto : 0;
};

/**
 * Cuarto de hora que hay a esa altura del calendario. `alto` es la altura total en píxeles: con
 * ella se deduce cuánto mide una hora normal, que depende de la pantalla.
 */
export function minutoEnAltura(
  { hastaMinuto }: Pick<Escala, "hastaMinuto">,
  limites: Tramo,
  y: number,
  alto: number,
  pxPorRem: number,
) {
  const total = hastaMinuto(limites.hasta);
  const hora = total.horas ? (alto - total.rem * pxPorRem) / total.horas : 0;
  let minuto = limites.desde;
  while (minuto + PASO < limites.hasta) {
    const siguiente = hastaMinuto(minuto + PASO);
    if (siguiente.horas * hora + siguiente.rem * pxPorRem > y) break;
    minuto += PASO;
  }
  return minuto;
}

export const enReloj = (minuto: number) =>
  `${Math.floor(minuto / 60)}:${String(minuto % 60).padStart(2, "0")}`;

/** «9:30» o «09:30» → 570; null si no es una hora. */
export function deReloj(hora: string | undefined) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hora ?? "");
  const minuto = m ? Number(m[1]) * 60 + Number(m[2]) : -1;
  return m && Number(m[2]) < 60 && minuto < 1440 ? minuto : null;
}
