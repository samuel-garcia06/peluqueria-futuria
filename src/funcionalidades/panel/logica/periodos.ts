import {
  diaLargo,
  fechaDe,
  horaEn,
  instanteEn,
  lunesDe,
  sumarDias,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";

// Periodos del panel en hora del negocio. Un «día» va de las 00:00 a las 00:00 del día
// siguiente en Madrid (23 o 25 horas los días de cambio de hora).

export type Rango = { desde: string; hasta: string };

export const rangoDias = (desde: Fecha, dias: number, zona: string): Rango => ({
  desde: instanteEn(desde, "00:00", zona),
  hasta: instanteEn(sumarDias(desde, dias), "00:00", zona),
});

export const rangoDia = (fecha: Fecha, zona: string) => rangoDias(fecha, 1, zona);

export const diasDeSemana = (fecha: Fecha): Fecha[] =>
  Array.from({ length: 7 }, (_, i) => sumarDias(lunesDe(fecha), i));

export const rangoSemana = (fecha: Fecha, zona: string) => rangoDias(lunesDe(fecha), 7, zona);

/** Agrupa por día (en la zona) cosas que tienen `inicio`, respetando su orden. */
export function agruparPorDia<T extends { inicio: string }>(lista: T[], zona: string) {
  const grupos = new Map<Fecha, T[]>();
  for (const elemento of lista) {
    const dia = fechaDe(elemento.inicio, zona);
    grupos.set(dia, [...(grupos.get(dia) ?? []), elemento]);
  }
  return grupos;
}

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

/**
 * «Jueves, 24 de diciembre (todo el día)», «Del lunes, 4 de enero al viernes, 8 de enero»
 * o «Lunes, 4 de enero, de 10:00 a 12:00».
 */
export function describirCierre({ inicio, fin }: { inicio: string; fin: string }, zona: string) {
  const diaInicio = fechaDe(inicio, zona);
  const diaFin = fechaDe(fin, zona);
  const enteros = horaEn(inicio, zona) === "0:00" && horaEn(fin, zona) === "0:00";
  if (enteros) {
    const ultimo = sumarDias(diaFin, -1);
    return ultimo === diaInicio
      ? `${mayuscula(diaLargo(diaInicio))} (todo el día)`
      : `Del ${diaLargo(diaInicio)} al ${diaLargo(ultimo)}`;
  }
  if (diaInicio === diaFin) {
    return `${mayuscula(diaLargo(diaInicio))}, de ${horaEn(inicio, zona)} a ${horaEn(fin, zona)}`;
  }
  return `Del ${diaLargo(diaInicio)}, ${horaEn(inicio, zona)} al ${diaLargo(diaFin)}, ${horaEn(fin, zona)}`;
}
