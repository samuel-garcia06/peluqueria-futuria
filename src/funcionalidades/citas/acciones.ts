"use server";

import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { cambiarEstadoCitaCon, cancelarMiCitaCon, reservarCitaCon } from "./datos";
import type { EntradaCambioEstado, EntradaReserva } from "./logica/esquemas";

// Server Actions: cualquiera puede llamarlas con un POST directo, sin pasar por la web.
// Por eso son finas y delegan en la capa de datos, que valida y comprueba permisos.

export async function reservarCita(entrada: EntradaReserva) {
  return reservarCitaCon(await crearClienteServidor(), entrada);
}

export async function cancelarMiCita(entrada: { citaId: string }) {
  return cancelarMiCitaCon(await crearClienteServidor(), entrada);
}

export async function cambiarEstadoCita(entrada: EntradaCambioEstado) {
  return cambiarEstadoCitaCon(await crearClienteServidor(), entrada);
}
