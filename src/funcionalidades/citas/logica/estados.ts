import type { EstadoCita } from "./esquemas";

// Cómo ve la clienta cada estado de su cita.
export const TEXTO_ESTADO: Record<EstadoCita, string> = {
  pendiente: "Pendiente de confirmar",
  confirmada: "Confirmada",
  cancelada: "Cancelada",
  completada: "Completada",
  no_presentada: "No acudiste",
};

export const esActiva = (estado: EstadoCita) => estado === "pendiente" || estado === "confirmada";

/** Se puede cancelar en línea si sigue activa y falta más del margen de cancelación. */
export const sePuedeCancelar = (
  cita: { estado: EstadoCita; inicio: string },
  margenMinutos: number,
  ahora: number,
) => esActiva(cita.estado) && Date.parse(cita.inicio) - ahora > margenMinutos * 60_000;

/** «24 horas», «90 minutos», «1 hora» */
export function textoMargen(minutos: number) {
  if (minutos % 60 !== 0) return `${minutos} minutos`;
  const horas = minutos / 60;
  return horas === 1 ? "1 hora" : `${horas} horas`;
}
