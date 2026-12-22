// Cuándo está abierta la peluquería, en hora del negocio (Europe/Madrid), restando los
// cierres (festivos, vacaciones o franjas bloqueadas) al horario semanal.
// Funciones puras: reciben «ahora» para poder probarlas con cualquier fecha.

export type FranjaSemanal = { diaSemana: number; apertura: string; cierre: string };
export type Intervalo = { inicio: Date; fin: Date };

export type EstadoApertura =
  { abierto: true; cierraA: Date } | { abierto: false; abreA: Date | null };

const MINUTO = 60_000;

type FechaLocal = { anio: number; mes: number; dia: number; diaSemana: number };

const formateadores = new Map<string, Intl.DateTimeFormat>();
function formateador(zona: string) {
  let f = formateadores.get(zona);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: zona,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      weekday: "short",
    });
    formateadores.set(zona, f);
  }
  return f;
}

const DIAS: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

function partes(instante: Date, zona: string) {
  const p = Object.fromEntries(
    formateador(zona)
      .formatToParts(instante)
      .map((x) => [x.type, x.value]),
  );
  return {
    anio: Number(p.year),
    mes: Number(p.month),
    dia: Number(p.day),
    hora: Number(p.hour),
    minuto: Number(p.minute),
    segundo: Number(p.second),
    diaSemana: DIAS[p.weekday ?? ""] ?? 0,
  };
}

/** Fecha del calendario (día, mes, año y día de la semana 1–7) en la zona dada. */
export function fechaLocal(instante: Date, zona: string): FechaLocal {
  const { anio, mes, dia, diaSemana } = partes(instante, zona);
  return { anio, mes, dia, diaSemana };
}

// Diferencia entre la hora local y UTC en ese instante, en milisegundos.
function desfase(instante: Date, zona: string) {
  const p = partes(instante, zona);
  const comoUtc = Date.UTC(p.anio, p.mes - 1, p.dia, p.hora, p.minuto, p.segundo);
  return comoUtc - Math.floor(instante.getTime() / 1000) * 1000;
}

/** Instante en que el reloj de la zona marca esa fecha y hora (resuelve el cambio de hora). */
export function instanteLocal(anio: number, mes: number, dia: number, hhmm: string, zona: string) {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  const comoUtc = Date.UTC(anio, mes - 1, dia, h, m);
  const primero = comoUtc - desfase(new Date(comoUtc), zona);
  return new Date(comoUtc - desfase(new Date(primero), zona));
}

// Resta a cada intervalo abierto las partes que caen dentro de algún cierre.
function restar(abiertos: Intervalo[], cierres: Intervalo[]): Intervalo[] {
  let resultado = abiertos;
  for (const c of cierres) {
    resultado = resultado.flatMap((a) => {
      if (c.fin <= a.inicio || c.inicio >= a.fin) return [a];
      const trozos: Intervalo[] = [];
      if (c.inicio > a.inicio) trozos.push({ inicio: a.inicio, fin: c.inicio });
      if (c.fin < a.fin) trozos.push({ inicio: c.fin, fin: a.fin });
      return trozos;
    });
  }
  return resultado;
}

/** Intervalos abiertos desde el día de «desde» y durante «dias» días, ya sin los cierres. */
export function intervalosAbiertos(
  franjas: FranjaSemanal[],
  cierres: { inicio: string | Date; fin: string | Date }[],
  desde: Date,
  dias: number,
  zona: string,
): Intervalo[] {
  const hoy = fechaLocal(desde, zona);
  const abiertos: Intervalo[] = [];
  for (let i = 0; i < dias; i++) {
    // Mediodía UTC del día i: siempre cae en el mismo día del calendario en Madrid.
    const dia = fechaLocal(new Date(Date.UTC(hoy.anio, hoy.mes - 1, hoy.dia + i, 12)), zona);
    for (const f of franjas.filter((x) => x.diaSemana === dia.diaSemana)) {
      abiertos.push({
        inicio: instanteLocal(dia.anio, dia.mes, dia.dia, f.apertura, zona),
        fin: instanteLocal(dia.anio, dia.mes, dia.dia, f.cierre, zona),
      });
    }
  }
  abiertos.sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
  const bloqueos = cierres.map((c) => ({ inicio: new Date(c.inicio), fin: new Date(c.fin) }));
  return restar(abiertos, bloqueos).filter((x) => x.fin.getTime() - x.inicio.getTime() >= MINUTO);
}

/** ¿Está abierta ahora? Si lo está, hasta cuándo; si no, cuándo vuelve a abrir. */
export function estadoApertura(intervalos: Intervalo[], ahora: Date): EstadoApertura {
  const actual = intervalos.find((x) => x.inicio <= ahora && ahora < x.fin);
  if (actual) {
    // Si dos franjas se tocan (p. ej. sin descanso), el cierre real es el de la última.
    let cierraA = actual.fin;
    for (const x of intervalos) if (x.inicio.getTime() === cierraA.getTime()) cierraA = x.fin;
    return { abierto: true, cierraA };
  }
  const siguiente = intervalos.find((x) => x.inicio > ahora);
  return { abierto: false, abreA: siguiente?.inicio ?? null };
}
