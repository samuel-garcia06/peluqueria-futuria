"use server";

import { updateTag } from "next/cache";
import { ETIQUETAS } from "@/compartido/cache";
import type { Resultado } from "@/compartido/resultado";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import {
  actualizarFranjaCon,
  citasActivasEnPeriodoCon,
  crearCierreCon,
  crearFranjaCon,
  eliminarCierreCon,
  eliminarFranjaCon,
} from "./datos";
import type { EntradaCierre, EntradaFranja } from "./logica/esquemas";

function refrescarHorario<T>(resultado: Resultado<T>) {
  if (resultado.ok) updateTag(ETIQUETAS.horario);
  return resultado;
}

export async function crearFranja(entrada: EntradaFranja) {
  return refrescarHorario(await crearFranjaCon(await crearClienteServidor(), entrada));
}

export async function actualizarFranja(entrada: EntradaFranja & { id: number }) {
  return refrescarHorario(await actualizarFranjaCon(await crearClienteServidor(), entrada));
}

export async function eliminarFranja(entrada: { id: number }) {
  return refrescarHorario(await eliminarFranjaCon(await crearClienteServidor(), entrada));
}

export async function crearCierre(entrada: EntradaCierre) {
  return refrescarHorario(await crearCierreCon(await crearClienteServidor(), entrada));
}

// Solo lectura: no cambia la caché pública.
export async function citasAfectadasPorCierre(entrada: { inicio: string; fin: string }) {
  return citasActivasEnPeriodoCon(await crearClienteServidor(), entrada);
}

export async function eliminarCierre(entrada: { id: number }) {
  return refrescarHorario(await eliminarCierreCon(await crearClienteServidor(), entrada));
}
