import "server-only";
import { exigirUsuario } from "@/compartido/sesion";
import { exito, falloBaseDatos, falloValidacion, type Resultado } from "@/compartido/resultado";
import type { ClienteBD } from "@/compartido/supabase/cliente";
import { esquemaPerfil } from "./logica/esquemas";

export type Perfil = { nombre: string; telefono: string | null };

export async function obtenerMiPerfilCon(db: ClienteBD): Promise<Resultado<Perfil>> {
  const usuario = await exigirUsuario(db);
  if (!usuario.ok) return usuario;
  const { data, error } = await db
    .from("perfiles")
    .select("nombre, telefono")
    .eq("id", usuario.datos.id)
    .single();
  if (error) return falloBaseDatos("obtener_perfil", error);
  return exito(data);
}

// Solo nombre y teléfono: la base de datos no permite tocar ninguna otra columna.
export async function actualizarMiPerfilCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<Perfil>> {
  const datos = esquemaPerfil.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const usuario = await exigirUsuario(db);
  if (!usuario.ok) return usuario;
  const { data, error } = await db
    .from("perfiles")
    .update({ nombre: datos.data.nombre, telefono: datos.data.telefono })
    .eq("id", usuario.datos.id)
    .select("nombre, telefono")
    .single();
  if (error) return falloBaseDatos("actualizar_perfil", error);
  return exito(data);
}
