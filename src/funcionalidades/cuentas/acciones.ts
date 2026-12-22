"use server";

import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { actualizarMiPerfilCon } from "./datos";
import type { EntradaPerfil } from "./logica/esquemas";

export async function actualizarMiPerfil(entrada: EntradaPerfil) {
  return actualizarMiPerfilCon(await crearClienteServidor(), entrada);
}

// Cierra la sesión en el servidor (borra las cookies). El botón recarga después la web.
export async function cerrarSesion() {
  await (await crearClienteServidor()).auth.signOut();
}
