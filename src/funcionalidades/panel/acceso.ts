import "server-only";
import type { Metadata } from "next";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { exigirAdministradora } from "@/compartido/sesion";
import { RUTAS, conVuelta } from "@/compartido/rutas";
import { crearClienteServidor } from "@/compartido/supabase/servidor";

// Una sola consulta por petición aunque lo pregunten el layout, la página y su título.
const permisoDelPanel = cache(async () => {
  const db = await crearClienteServidor();
  return { db, permiso: await exigirAdministradora(db) };
});

/** Título de la pestaña. Solo lo recibe la administradora: a los demás les diría qué hay aquí. */
export async function tituloDelPanel(titulo: string): Promise<Metadata> {
  const { permiso } = await permisoDelPanel();
  return permiso.ok ? { title: `${titulo} · Panel` } : {};
}

// Puerta del panel. Va en el layout (antes de pintar nada, ni la navegación) y otra vez en
// cada página: Next.js puede pedir una página sin volver a pasar por su layout. Sin sesión
// lleva a entrar; con sesión de clienta responde como si /admin no existiera. La base de
// datos vuelve a comprobarlo en cada consulta.
export async function exigirPanel() {
  const { db, permiso } = await permisoDelPanel();
  if (!permiso.ok) {
    if (permiso.codigo === "sin_sesion") redirect(conVuelta(RUTAS.entrar, RUTAS.panel));
    notFound();
  }
  return db;
}
