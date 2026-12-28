"use server";

import { RUTAS } from "@/compartido/rutas";
import { exigirAdministradora } from "@/compartido/sesion";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { actualizarMiPerfilCon } from "./datos";
import type { EntradaPerfil } from "./logica/esquemas";

export async function actualizarMiPerfil(entrada: EntradaPerfil) {
  return actualizarMiPerfilCon(await crearClienteServidor(), entrada);
}

// Adónde ir al entrar sin un destino pedido: la administradora, derecha al calendario. Es solo
// comodidad; el permiso lo comprueban el panel y la base de datos.
export async function destinoAlEntrar() {
  const permiso = await exigirAdministradora(await crearClienteServidor());
  return permiso.ok ? RUTAS.panel : RUTAS.cuenta;
}

// Cierra la sesión en el servidor (borra las cookies). El botón recarga después la web.
export async function cerrarSesion() {
  await (await crearClienteServidor()).auth.signOut();
}
