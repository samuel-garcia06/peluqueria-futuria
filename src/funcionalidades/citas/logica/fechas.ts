import { fechaLocal, instanteLocal } from "@/funcionalidades/horario/logica/apertura";

// Fechas de la reserva. Un día se maneja como texto "AAAA-MM-DD" (fecha de calendario en
// Madrid, sin hora), y las horas como instantes ISO que se muestran en la zona del negocio.

export type Fecha = string;
export type Mes = string; // "AAAA-MM"

const dos = (n: number) => String(n).padStart(2, "0");
const mediodiaUTC = (fecha: Fecha) => new Date(`${fecha}T12:00:00Z`);

export function hoyEn(zona: string, ahora: Date = new Date()): Fecha {
  const { anio, mes, dia } = fechaLocal(ahora, zona);
  return `${anio}-${dos(mes)}-${dos(dia)}`;
}

/** Día del calendario (en la zona dada) en que cae un instante. */
export const fechaDe = (instante: string, zona: string): Fecha => hoyEn(zona, new Date(instante));

export function sumarDias(fecha: Fecha, dias: number): Fecha {
  const d = mediodiaUTC(fecha);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export const mesDe = (fecha: Fecha): Mes => fecha.slice(0, 7);

/** Día de la semana de una fecha: 1 = lunes … 7 = domingo. */
export const diaSemanaDe = (fecha: Fecha) => ((mediodiaUTC(fecha).getUTCDay() + 6) % 7) + 1;

/** Lunes de la semana de esa fecha. */
export const lunesDe = (fecha: Fecha): Fecha => sumarDias(fecha, 1 - diaSemanaDe(fecha));

/** Instante ISO de un día y una hora («HH:MM») de la zona dada (tiene en cuenta el cambio de hora). */
export function instanteEn(fecha: Fecha, hhmm: string, zona: string): string {
  const [anio, mes, dia] = fecha.split("-").map(Number) as [number, number, number];
  return instanteLocal(anio, mes, dia, hhmm, zona).toISOString();
}

export function sumarMeses(mes: Mes, meses: number): Mes {
  const d = mediodiaUTC(`${mes}-01`);
  d.setUTCMonth(d.getUTCMonth() + meses);
  return d.toISOString().slice(0, 7);
}

export const ultimoDiaDelMes = (mes: Mes): Fecha => sumarDias(`${sumarMeses(mes, 1)}-01`, -1);

/** Casillas del mes en una cuadrícula que empieza en lunes; null = casilla vacía. */
export function casillasDelMes(mes: Mes): (Fecha | null)[] {
  const primero = mediodiaUTC(`${mes}-01`);
  const huecosAntes = (primero.getUTCDay() + 6) % 7;
  const dias = Number(ultimoDiaDelMes(mes).slice(8));
  return [
    ...Array.from({ length: huecosAntes }, () => null),
    ...Array.from({ length: dias }, (_, i) => `${mes}-${dos(i + 1)}`),
  ];
}

const formato = (opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-ES", opciones);
const fNombreMes = formato({ month: "long", year: "numeric", timeZone: "UTC" });
const fDiaLargo = formato({ weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const fDiaSemanaCorto = formato({ weekday: "short", timeZone: "UTC" });

/** «enero de 2027» */
export const nombreMes = (mes: Mes) => fNombreMes.format(mediodiaUTC(`${mes}-01`));

/** «martes, 12 de enero» */
export const diaLargo = (fecha: Fecha) => fDiaLargo.format(mediodiaUTC(fecha));

/** «mar» */
export const diaSemanaCorto = (fecha: Fecha) => fDiaSemanaCorto.format(mediodiaUTC(fecha));

const horas = new Map<string, Intl.DateTimeFormat>();
/** «9:30» en la zona del negocio. */
export function horaEn(instante: string, zona: string) {
  let f = horas.get(zona);
  if (!f) {
    f = formato({ hour: "numeric", minute: "2-digit", timeZone: zona });
    horas.set(zona, f);
  }
  return f.format(new Date(instante));
}

/** «martes, 12 de enero, a las 9:30» */
export const diaYHora = (instante: string, zona: string) =>
  `${diaLargo(fechaDe(instante, zona))}, a las ${horaEn(instante, zona)}`;

export type Hueco = { inicio: string; hora: string };

// El descanso de mediodía empieza a las 14:00: lo anterior a las 15:00 es «mañana».
export function agruparHuecos(huecos: string[], zona: string) {
  const grupos: { manana: Hueco[]; tarde: Hueco[] } = { manana: [], tarde: [] };
  for (const inicio of huecos) {
    const hora = horaEn(inicio, zona);
    (Number(hora.split(":")[0]) < 15 ? grupos.manana : grupos.tarde).push({ inicio, hora });
  }
  return grupos;
}

const fDiaSemana = formato({ weekday: "long", timeZone: "UTC" });
const fDiaYMes = formato({ day: "numeric", month: "long", timeZone: "UTC" });

/** «12 de enero» */
export const diaYMes = (fecha: Fecha) => fDiaYMes.format(mediodiaUTC(fecha));

/** Para «Nos vemos…»: hoy, mañana, el martes o, si queda más de una semana, el martes 12. */
export function cuandoNosVemos(dia: Fecha, hoy: Fecha) {
  if (dia === hoy) return "hoy";
  if (dia === sumarDias(hoy, 1)) return "mañana";
  const nombre = `el ${fDiaSemana.format(mediodiaUTC(dia))}`;
  return dia < sumarDias(hoy, 7) ? nombre : `${nombre} ${Number(dia.slice(8))}`;
}
