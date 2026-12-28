import "server-only";
import { exito, type Resultado } from "@/compartido/resultado";
import type { ClienteBD } from "@/compartido/supabase/cliente";
import { listarCitasAdminCon, type CitaAdmin } from "@/funcionalidades/citas/datos";
import { instanteEn, sumarDias, type Fecha } from "@/funcionalidades/citas/logica/fechas";
import type { Consulta } from "./logica/vista";

// Lecturas del calendario. Todas pasan por listarCitasAdminCon, que valida, comprueba que quien
// llama es la administradora y nunca usa la caché compartida.

const DIA = 86_400_000;
type Filtro = { estado?: string; busqueda?: string };

/** Junta varias consultas, sin repetir las citas que caen en dos periodos. */
async function juntar(
  consultas: Promise<Resultado<CitaAdmin[]>>[],
): Promise<Resultado<CitaAdmin[]>> {
  const todas = new Map<string, CitaAdmin>();
  for (const r of await Promise.all(consultas)) {
    if (!r.ok) return r;
    for (const cita of r.datos) todas.set(cita.id, cita);
  }
  return exito([...todas.values()].sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio)));
}

const entreDias = (db: ClienteBD, desde: Fecha, hasta: Fecha, zona: string, filtro?: Filtro) =>
  listarCitasAdminCon(db, {
    desde: instanteEn(desde, "00:00", zona),
    hasta: instanteEn(hasta, "00:00", zona),
    ...filtro,
  });

/** Citas de unos días. Un mes va en dos mitades: cada consulta devuelve como mucho 500. */
export function citasEntre(db: ClienteBD, primero: Fecha, dias: number, zona: string) {
  const fin = sumarDias(primero, dias);
  if (dias <= 16) return entreDias(db, primero, fin, zona);
  const mitad = sumarDias(primero, 16);
  return juntar([entreDias(db, primero, mitad, zona), entreDias(db, mitad, fin, zona)]);
}

/**
 * Lo que queda por hacer: confirmadas desde ahora (las reservas se abren con 60 días) y
 * pendientes, también las de los últimos 30 días que nadie llegó a contestar.
 */
export async function citasPorDelante(
  db: ClienteBD,
  ahora: number,
): Promise<Resultado<{ pendientes: CitaAdmin[]; confirmadas: CitaAdmin[] }>> {
  const hasta = new Date(ahora + 62 * DIA).toISOString();
  const [pendientes, confirmadas] = await Promise.all([
    listarCitasAdminCon(db, {
      desde: new Date(ahora - 30 * DIA).toISOString(),
      hasta,
      estado: "pendiente",
    }),
    listarCitasAdminCon(db, {
      desde: new Date(ahora).toISOString(),
      hasta,
      estado: "confirmada",
    }),
  ]);
  if (!pendientes.ok) return pendientes;
  if (!confirmadas.ok) return confirmadas;
  return exito({ pendientes: pendientes.datos, confirmadas: confirmadas.datos });
}

export const DIAS_TRIMESTRE = 90;

/** Por nombre o teléfono: todo lo que viene y `atras` trimestres anteriores. */
export function buscarCitas(
  db: ClienteBD,
  { busqueda, estado, atras }: Consulta,
  hoy: Fecha,
  zona: string,
) {
  const tramos: [Fecha, Fecha][] = [[hoy, sumarDias(hoy, 62)]];
  for (let i = 0; i < atras; i++) {
    tramos.push([sumarDias(hoy, -DIAS_TRIMESTRE * (i + 1)), sumarDias(hoy, -DIAS_TRIMESTRE * i)]);
  }
  return juntar(tramos.map(([a, b]) => entreDias(db, a, b, zona, { busqueda, estado })));
}
