import { expect } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Sesion } from "./clientes";

type ErrorPostgrest = { message: string; code?: string } | null;

// Error de la API por falta de permiso (GRANT) o por esquema no expuesto.
export function esperarDenegado(error: ErrorPostgrest) {
  expect(error, "se esperaba que la API lo rechazara").not.toBeNull();
  expect(["42501", "PGRST106", "PGRST202", "PGRST205"]).toContain(error?.code);
}

// Error de negocio lanzado por nuestras funciones SQL (el código va en el mensaje).
export function esperarError(error: ErrorPostgrest, codigo: string) {
  expect(error, `se esperaba el error ${codigo}`).not.toBeNull();
  expect(error?.message).toBe(codigo);
}

export async function servicioCorto(db: SupabaseClient) {
  const { data, error } = await db
    .from("servicios")
    .select("id, nombre, precio_centimos, duracion_minutos")
    .eq("activo", true)
    .order("duracion_minutos")
    .limit(1)
    .single();
  if (error) throw error;
  return data;
}

const fechaISO = (fecha: Date) => fecha.toISOString().slice(0, 10);

// Primer día, a partir de dentro de 3 días (para poder cancelar con 24 h de margen),
// con al menos `minimo` huecos libres.
export async function diaConHuecos(db: SupabaseClient, servicioId: number, minimo: number) {
  for (let dias = 3; dias < 55; dias++) {
    const fecha = fechaISO(new Date(Date.now() + dias * 86_400_000));
    const { data, error } = await db.rpc("huecos_disponibles", {
      p_servicio_id: servicioId,
      p_fecha: fecha,
    });
    if (error) throw error;
    const huecos = data as string[];
    if (huecos.length >= minimo) return { fecha, huecos };
  }
  throw new Error(`No hay ningún día con ${minimo} huecos libres en los próximos 55 días`);
}

export async function huecosDe(db: SupabaseClient, servicioId: number, fecha: string) {
  const { data, error } = await db.rpc("huecos_disponibles", {
    p_servicio_id: servicioId,
    p_fecha: fecha,
  });
  if (error) throw error;
  return (data as string[]).map((hueco) => new Date(hueco).getTime());
}

export const sumarMinutos = (iso: string, minutos: number) =>
  new Date(new Date(iso).getTime() + minutos * 60_000).toISOString();

// Deja a los clientes de prueba sin citas activas: la administradora las cancela.
export async function cancelarCitasActivas(admin: Sesion, clientes: string[]) {
  const { data, error } = await admin.db
    .from("citas")
    .select("id")
    .in("cliente_id", clientes)
    .in("estado", ["pendiente", "confirmada"]);
  if (error) throw error;
  for (const { id } of data) {
    const { error: fallo } = await admin.db.rpc("cambiar_estado_cita", {
      p_cita_id: id,
      p_estado: "cancelada",
    });
    if (fallo) throw fallo;
  }
}

// Los usuarios creados en el panel no traen nombre ni teléfono; sin ellos no se reserva.
export async function completarPerfil({ db, id }: Sesion, nombre: string, telefono: string) {
  const { error } = await db.from("perfiles").update({ nombre, telefono }).eq("id", id);
  if (error) throw error;
}
