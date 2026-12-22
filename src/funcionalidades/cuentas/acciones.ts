"use server";

import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { actualizarMiPerfilCon } from "./datos";
import type { EntradaPerfil } from "./logica/esquemas";

export async function actualizarMiPerfil(entrada: EntradaPerfil) {
  return actualizarMiPerfilCon(await crearClienteServidor(), entrada);
}
