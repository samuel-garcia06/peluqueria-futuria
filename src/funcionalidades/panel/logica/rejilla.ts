import {
  diaSemanaDe,
  fechaDe,
  horaEn,
  instanteEn,
  sumarDias,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";
import type { FranjaSemanal } from "@/funcionalidades/horario/logica/apertura";

// Geometría del calendario por horas. Todo se mide en minutos del reloj del negocio (0–1440),
// no en instantes: así el día del cambio de hora las 10:00 siguen estando a la altura de las 10:00.

export type Tramo = { desde: number; hasta: number };
type Cierre = { inicio: string; fin: string; motivo: string };

const DIA = 1440;

const aMinutos = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Minutos desde las 00:00 en el reloj del negocio. */
export const minutosEn = (instante: string, zona: string) => aMinutos(horaEn(instante, zona));

/** Parte de un periodo que cae en ese día, o null si no lo toca. */
export function tramoEnDia(
  { inicio, fin }: { inicio: string; fin: string },
  dia: Fecha,
  zona: string,
): Tramo | null {
  const empieza = Date.parse(instanteEn(dia, "00:00", zona));
  const acaba = Date.parse(instanteEn(sumarDias(dia, 1), "00:00", zona));
  if (Date.parse(fin) <= empieza || Date.parse(inicio) >= acaba) return null;
  return {
    desde: Date.parse(inicio) <= empieza ? 0 : minutosEn(inicio, zona),
    hasta: Date.parse(fin) >= acaba ? DIA : minutosEn(fin, zona),
  };
}

function restar(tramos: Tramo[], quitar: Tramo[]) {
  return quitar.reduce(
    (quedan, q) =>
      quedan.flatMap((t) =>
        [
          { desde: t.desde, hasta: Math.min(t.hasta, q.desde) },
          { desde: Math.max(t.desde, q.hasta), hasta: t.hasta },
        ].filter((x) => x.hasta > x.desde),
      ),
    tramos,
  );
}

export type JornadaDia = {
  fecha: Fecha;
  /** Ese día de la semana no se abre nunca. */
  sinHorario: boolean;
  /** No queda ni un rato abierto: por horario o por un cierre. */
  cerrado: boolean;
  motivo: string;
  /** Ratos en los que se puede reservar. */
  abierto: Tramo[];
  /** Entre dos franjas del mismo día (mediodía). */
  descansos: Tramo[];
  /** Cierres de unas horas, con su motivo. En un día cerrado entero va vacío. */
  cierres: (Tramo & { motivo: string })[];
};

/** «Festivo nacional: Año Nuevo» → «Año Nuevo»: en una columna estrecha sobra lo primero. */
const motivoCorto = (motivo: string) => motivo.replace(/^Festivo nacional: /, "");

/** Horario real de un día: franjas de la semana menos los cierres. */
export function jornadaDe(
  fecha: Fecha,
  franjas: FranjaSemanal[],
  cierres: Cierre[],
  zona: string,
): JornadaDia {
  const delDia = franjas
    .filter((f) => f.diaSemana === diaSemanaDe(fecha))
    .map((f) => ({ desde: aMinutos(f.apertura), hasta: aMinutos(f.cierre) }))
    .sort((a, b) => a.desde - b.desde);
  const bloqueos = cierres.flatMap((c) => {
    const tramo = tramoEnDia(c, fecha, zona);
    return tramo ? [{ ...tramo, motivo: motivoCorto(c.motivo) }] : [];
  });
  const abierto = restar(delDia, bloqueos);
  const cerrado = abierto.length === 0;
  return {
    fecha,
    sinHorario: delDia.length === 0,
    cerrado,
    motivo: cerrado ? (bloqueos.find((b) => b.motivo)?.motivo ?? "") : "",
    abierto,
    descansos: delDia
      .slice(1)
      .map((f, i) => ({ desde: delDia[i]!.hasta, hasta: f.desde }))
      .filter((t) => t.hasta > t.desde),
    cierres: cerrado ? [] : bloqueos,
  };
}

/** Horas enteras que se dibujan: el horario de la semana, ampliado si hay citas fuera de él. */
export function horasVisibles(franjas: FranjaSemanal[], citas: Tramo[]) {
  const desde = [...franjas.map((f) => aMinutos(f.apertura)), ...citas.map((c) => c.desde)];
  const hasta = [...franjas.map((f) => aMinutos(f.cierre)), ...citas.map((c) => c.hasta)];
  if (!desde.length) return { desde: 9, hasta: 20 };
  return { desde: Math.floor(Math.min(...desde) / 60), hasta: Math.ceil(Math.max(...hasta) / 60) };
}

// ---------- Alturas ----------

// Una cita de 15 minutos mediría 15 px: ni se lee ni se acierta con el dedo. En vez de agrandar
// todo el día (y obligar a bajar siempre), solo se estiran las horas que tienen citas cortas.
const CORTA = 30;
const ALTO_CORTA = 1.75; // rem: 28 px
const HORA_ESTIRADA = 5.25; // rem: nunca más baja que una hora normal (--hora en panel.css)

/** Altura como `horas × var(--hora) + rem`: las horas normales se adaptan a la pantalla. */
export type Altura = { horas: number; rem: number };

export function crearEscala(visibles: { desde: number; hasta: number }, citas: Tramo[]) {
  const altos = Array.from({ length: visibles.hasta - visibles.desde }, (_, i) => {
    const hora = { desde: (visibles.desde + i) * 60, hasta: (visibles.desde + i + 1) * 60 };
    const cortas = citas.filter(
      (c) => c.hasta - c.desde < CORTA && c.desde < hora.hasta && c.hasta > hora.desde,
    );
    if (!cortas.length) return 0;
    const minima = Math.min(...cortas.map((c) => c.hasta - c.desde));
    return Math.max(HORA_ESTIRADA, (ALTO_CORTA * 60) / minima);
  });
  /** Distancia desde arriba hasta ese minuto. */
  const hastaMinuto = (minuto: number): Altura => {
    const total = { horas: 0, rem: 0 };
    altos.forEach((rem, i) => {
      const parte = Math.min(Math.max(minuto / 60 - (visibles.desde + i), 0), 1);
      if (rem) total.rem += rem * parte;
      else total.horas += parte;
    });
    return total;
  };
  return {
    hastaMinuto,
    alto: ({ desde, hasta }: Tramo): Altura => {
      const a = hastaMinuto(desde);
      const b = hastaMinuto(hasta);
      return { horas: b.horas - a.horas, rem: b.rem - a.rem };
    },
  };
}
export type Escala = ReturnType<typeof crearEscala>;

const redondo = (n: number) => Number(n.toFixed(4));
export const enCss = ({ horas, rem }: Altura) =>
  `calc(var(--hora) * ${redondo(horas)} + ${redondo(rem)}rem)`;

// ---------- Citas que coinciden ----------

export type Colocada<T> = T & { izquierda: number; ancho: number };

/**
 * Reparte el ancho entre las citas que coinciden, para que ninguna tape a otra. Las canceladas
 * van a la derecha y ocupan la mitad que una activa.
 */
export function repartir<T extends Tramo & { cancelada: boolean }>(citas: T[]): Colocada<T>[] {
  const orden = [...citas].sort((a, b) => a.desde - b.desde || a.hasta - b.hasta);
  const grupos: T[][] = [];
  let limite = -1;
  for (const cita of orden) {
    if (cita.desde >= limite) grupos.push([]);
    grupos.at(-1)!.push(cita);
    limite = Math.max(limite, cita.hasta);
  }
  return grupos.flatMap((grupo) => {
    const carriles: { fin: number; peso: number; cancelada: boolean }[] = [];
    const carrilDe = new Map<T, number>();
    for (const cita of [...grupo].sort((a, b) => Number(a.cancelada) - Number(b.cancelada))) {
      let i = carriles.findIndex((c) => c.cancelada === cita.cancelada && c.fin <= cita.desde);
      if (i === -1) {
        i = carriles.length;
        carriles.push({ fin: 0, peso: cita.cancelada ? 1 : 2, cancelada: cita.cancelada });
      }
      carriles[i]!.fin = cita.hasta;
      carrilDe.set(cita, i);
    }
    const total = carriles.reduce((suma, c) => suma + c.peso, 0);
    return grupo.map((cita) => {
      const i = carrilDe.get(cita)!;
      const antes = carriles.slice(0, i).reduce((suma, c) => suma + c.peso, 0);
      return { ...cita, izquierda: antes / total, ancho: carriles[i]!.peso / total };
    });
  });
}

/** Primer rato libre de al menos `minimo` minutos: ahí cabe un rótulo sin tapar ninguna cita. */
export function ratoLibre(dentroDe: Tramo, citas: Tramo[], minimo: number): Tramo | null {
  return restar([dentroDe], citas).find((t) => t.hasta - t.desde >= minimo) ?? null;
}

/** Citas con su tramo del reloj, del día en que empiezan. */
export function conTramo<T extends { inicio: string; fin: string }>(citas: T[], zona: string) {
  return citas.map((cita) => {
    const fecha = fechaDe(cita.inicio, zona);
    return { cita, fecha, ...tramoEnDia(cita, fecha, zona)! };
  });
}
