import { fechaLocal, type EstadoApertura, type FranjaSemanal } from "./apertura";

const NOMBRES_DIA = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

/** «09:30» → «9:30». */
export const formatearHora = (hhmm: string) => hhmm.replace(/^0(\d)/, "$1");

function horaDe(instante: Date, zona: string) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: zona,
    hour: "numeric",
    minute: "2-digit",
  }).format(instante);
}

// «hoy», «mañana», «el lunes» o «el lunes 4 de enero» si queda a más de una semana.
function cuando(instante: Date, ahora: Date, zona: string) {
  const a = fechaLocal(ahora, zona);
  const b = fechaLocal(instante, zona);
  const dias = Math.round(
    (Date.UTC(b.anio, b.mes - 1, b.dia) - Date.UTC(a.anio, a.mes - 1, a.dia)) / 86_400_000,
  );
  if (dias === 0) return "hoy";
  if (dias === 1) return "mañana";
  const nombre = NOMBRES_DIA[b.diaSemana - 1];
  if (dias < 7) return `el ${nombre}`;
  return `el ${nombre} ${b.dia} de ${new Intl.DateTimeFormat("es-ES", { timeZone: zona, month: "long" }).format(instante)}`;
}

/** Estado para la web: «Abierto ahora» + «Cierra a las 14:00». */
export function describirEstado(estado: EstadoApertura, ahora: Date, zona: string) {
  if (estado.abierto) {
    return { titulo: "Abierto ahora", detalle: `Cierra a las ${horaDe(estado.cierraA, zona)}` };
  }
  if (!estado.abreA) return { titulo: "Cerrado", detalle: "Consulta el horario más abajo" };
  const dia = cuando(estado.abreA, ahora, zona);
  return {
    titulo: "Cerrado ahora",
    detalle: `Abre ${dia} a las ${horaDe(estado.abreA, zona)}`,
  };
}

/** Fecha de un cierre para listarlo: «viernes 25 de diciembre». */
export function fechaCierre(instante: Date, zona: string) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: zona,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(instante);
}

export type LineaHorario = { dias: string; horas: string };

/** «9:30–14:00 y 16:00–20:00», o «Cerrado» si ese día no hay franjas. */
export function horasDelDia(franjas: FranjaSemanal[], dia: number) {
  const delDia = franjas
    .filter((f) => f.diaSemana === dia)
    .sort((a, b) => a.apertura.localeCompare(b.apertura))
    .map((f) => `${formatearHora(f.apertura)}–${formatearHora(f.cierre)}`);
  return delDia.length ? delDia.join(" y ") : "Cerrado";
}

/** Días seguidos con el mismo horario, con el primero y el último (1 = lunes). */
export function horarioAgrupado(franjas: FranjaSemanal[]) {
  const lineas: { desde: number; hasta: number; horas: string }[] = [];
  for (let dia = 1; dia <= 7; dia++) {
    const horas = horasDelDia(franjas, dia);
    const ultima = lineas.at(-1);
    if (ultima && ultima.horas === horas) ultima.hasta = dia;
    else lineas.push({ desde: dia, hasta: dia, horas });
  }
  return lineas.map((linea) => {
    const a = NOMBRES_DIA[linea.desde - 1]!;
    const b = NOMBRES_DIA[linea.hasta - 1]!;
    const cuantos = linea.hasta - linea.desde;
    const dias = cuantos === 0 ? a : cuantos === 1 ? `${a} y ${b}` : `${a} a ${b}`;
    return { ...linea, dias: mayuscula(dias) };
  });
}

/** Horario agrupado, solo textos: «Lunes a viernes» + «9:30–14:00 y 16:00–20:00». */
export const resumenHorario = (franjas: FranjaSemanal[]): LineaHorario[] =>
  horarioAgrupado(franjas).map(({ dias, horas }) => ({ dias, horas }));

export const nombreDia = (diaSemana: number) => NOMBRES_DIA[diaSemana - 1] ?? "";

/** Horario de cada día de la semana, de lunes a domingo. */
export const horarioPorDia = (franjas: FranjaSemanal[]) =>
  NOMBRES_DIA.map((nombre, i) => ({
    diaSemana: i + 1,
    nombre: mayuscula(nombre),
    horas: horasDelDia(franjas, i + 1),
  }));
