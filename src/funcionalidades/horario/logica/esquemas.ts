import { z } from "zod";
import { fechaHora, horaDelDia, idNumerico, texto } from "@/compartido/validacion";

export const esquemaFranja = z
  .object({
    diaSemana: z.coerce.number().int().min(1, "Día no válido.").max(7, "Día no válido."), // 1 = lunes
    apertura: horaDelDia,
    cierre: horaDelDia,
  })
  .refine(({ apertura, cierre }) => apertura < cierre, {
    path: ["cierre"],
    message: "El cierre debe ser posterior a la apertura.",
  });

export const esquemaActualizacionFranja = esquemaFranja.and(z.object({ id: idNumerico }));

export const esquemaCierre = z
  .object({
    inicio: fechaHora,
    fin: fechaHora,
    motivo: texto(0, 200, "el motivo").default(""),
  })
  .refine(({ inicio, fin }) => new Date(inicio) < new Date(fin), {
    path: ["fin"],
    message: "El final debe ser posterior al inicio.",
  });

export const esquemaId = z.object({ id: idNumerico });

export const esquemaPeriodo = z
  .object({ inicio: fechaHora, fin: fechaHora })
  .refine(({ inicio, fin }) => new Date(inicio) < new Date(fin), {
    path: ["fin"],
    message: "El final debe ser posterior al inicio.",
  });

export type EntradaFranja = z.input<typeof esquemaFranja>;
export type EntradaCierre = z.input<typeof esquemaCierre>;
