import "server-only";
import type { ClienteBD } from "./supabase/cliente";
import { exito, fallo, type Resultado } from "./resultado";

export type Usuario = { id: string };

// getClaims() verifica la firma del token; nunca getSession(), que se fía de la cookie.
export async function usuarioActual(db: ClienteBD): Promise<Usuario | null> {
  const { data, error } = await db.auth.getClaims();
  const id = data?.claims?.sub;
  return error || !id ? null : { id };
}

export async function exigirUsuario(db: ClienteBD): Promise<Resultado<Usuario>> {
  const usuario = await usuarioActual(db);
  return usuario ? exito(usuario) : fallo("sin_sesion");
}

// Comprobación en el servidor para rechazar pronto. La base de datos lo vuelve a comprobar
// en cada política RLS y función, así que un fallo aquí no abriría el acceso.
export async function exigirAdministradora(db: ClienteBD): Promise<Resultado<Usuario>> {
  const usuario = await exigirUsuario(db);
  if (!usuario.ok) return usuario;
  const { data, error } = await db.rpc("soy_administradora");
  return !error && data === true ? usuario : fallo("sin_permiso");
}
