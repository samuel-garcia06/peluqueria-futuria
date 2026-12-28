import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CADA_POCO, ETIQUETAS } from "@/compartido/cache";
import type { Resultado } from "@/compartido/resultado";
import { crearClientePublico } from "@/compartido/supabase/publico";
import {
  listarCierresCon,
  listarHorarioCon,
  obtenerReglasCon,
  type Cierre,
  type Franja,
  type ReglasReserva,
} from "./datos";

// Lecturas públicas cacheadas (cliente sin sesión). Ver servicios/publico.ts.

const datosODescartar = <T>(resultado: Resultado<T>, que: string): T => {
  if (!resultado.ok) throw new Error(`No se pudo cargar ${que} (${resultado.codigo})`);
  return resultado.datos;
};

export async function horarioPublico(): Promise<Franja[]> {
  "use cache";
  cacheTag(ETIQUETAS.horario);
  cacheLife(CADA_POCO);
  return datosODescartar(await listarHorarioCon(crearClientePublico()), "el horario");
}

export async function cierresPublicos(): Promise<Cierre[]> {
  "use cache";
  cacheTag(ETIQUETAS.horario);
  cacheLife(CADA_POCO);
  return datosODescartar(await listarCierresCon(crearClientePublico()), "los cierres");
}

// Los límites cambian muy pocas veces (por SQL). Sin etiqueta: se refrescan cada hora.
export async function reglasReserva(): Promise<ReglasReserva> {
  "use cache";
  cacheLife("hours");
  return datosODescartar(await obtenerReglasCon(crearClientePublico()), "las reglas de reserva");
}
