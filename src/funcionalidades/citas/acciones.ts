"use server";

import { refresh } from "next/cache";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { apuntarCitaCon, cambiarEstadoCitaCon, cancelarMiCitaCon, reservarCitaCon } from "./datos";
import type { EntradaApuntar, EntradaCambioEstado, EntradaReserva } from "./logica/esquemas";

// Server Actions: cualquiera puede llamarlas con un POST directo, sin pasar por la web.
// Por eso son finas y delegan en la capa de datos, que valida y comprueba permisos.

export async function reservarCita(entrada: EntradaReserva) {
  return reservarCitaCon(await crearClienteServidor(), entrada);
}

export async function cancelarMiCita(entrada: { citaId: string }) {
  return cancelarMiCitaCon(await crearClienteServidor(), entrada);
}

export async function cambiarEstadoCita(entrada: EntradaCambioEstado) {
  const resultado = await cambiarEstadoCitaCon(await crearClienteServidor(), entrada);
  // La respuesta trae ya el calendario al día, sin una segunda petición desde el navegador.
  if (resultado.ok) refresh();
  return resultado;
}

export async function apuntarCita(entrada: EntradaApuntar) {
  const resultado = await apuntarCitaCon(await crearClienteServidor(), entrada);
  if (resultado.ok) refresh();
  return resultado;
}
