import { z } from "zod";
import { fecha, fechaHora, idNumerico, idUuid, texto } from "@/compartido/validacion";

export const ESTADOS_CITA = [
  "pendiente",
  "confirmada",
  "cancelada",
  "completada",
  "no_presentada",
] as const;
export type EstadoCita = (typeof ESTADOS_CITA)[number];

export const esquemaConsultaHuecos = z.object({ servicioId: idNumerico, fecha });

export const esquemaReserva = z.object({ servicioId: idNumerico, inicio: fechaHora });

export const esquemaCancelacion = z.object({ citaId: idUuid });

export const esquemaCambioEstado = z.object({
  citaId: idUuid,
  estado: z.enum(ESTADOS_CITA, { error: "Estado no válido." }),
});

export const esquemaFiltroCitasAdmin = z
  .object({
    desde: fechaHora,
    hasta: fechaHora,
    estado: z.enum(ESTADOS_CITA).optional(),
    busqueda: texto(0, 60, "la búsqueda").optional(),
  })
  .refine(({ desde, hasta }) => new Date(desde) < new Date(hasta), {
    path: ["hasta"],
    message: "La fecha final debe ser posterior a la inicial.",
  })
  .refine(
    // Evita consultas enormes: el panel pide días o semanas, no años.
    ({ desde, hasta }) => new Date(hasta).getTime() - new Date(desde).getTime() <= 93 * 86_400_000,
    { path: ["hasta"], message: "Elige un periodo de como mucho tres meses." },
  );

export type EntradaReserva = z.input<typeof esquemaReserva>;
export type EntradaCambioEstado = z.input<typeof esquemaCambioEstado>;
export type FiltroCitasAdmin = z.input<typeof esquemaFiltroCitasAdmin>;
