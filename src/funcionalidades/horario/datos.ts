import "server-only";
import { exigirAdministradora } from "@/compartido/sesion";
import {
  exito,
  fallo,
  falloBaseDatos,
  falloValidacion,
  type Resultado,
} from "@/compartido/resultado";
import type { ClienteBD } from "@/compartido/supabase/cliente";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import {
  esquemaActualizacionFranja,
  esquemaCierre,
  esquemaFranja,
  esquemaId,
} from "./logica/esquemas";

export type Franja = { id: number; diaSemana: number; apertura: string; cierre: string };
export type Cierre = { id: number; inicio: string; fin: string };
export type CierreAdmin = Cierre & { motivo: string };
export type ReglasReserva = {
  zonaHoraria: string;
  rejillaMinutos: number;
  antelacionMinimaMinutos: number;
  diasVista: number;
  maxCitasActivas: number;
  antelacionCancelacionMinutos: number;
};

type FilaFranja = { id: number; dia_semana: number; apertura: string; cierre: string };

// Postgres devuelve "09:30:00"; la web trabaja con "09:30".
const aFranja = (fila: FilaFranja): Franja => ({
  id: fila.id,
  diaSemana: fila.dia_semana,
  apertura: fila.apertura.slice(0, 5),
  cierre: fila.cierre.slice(0, 5),
});

// ---------- Lecturas públicas ----------

export async function listarHorarioCon(db: ClienteBD): Promise<Resultado<Franja[]>> {
  const { data, error } = await db
    .from("horarios")
    .select("id, dia_semana, apertura, cierre")
    .order("dia_semana")
    .order("apertura");
  if (error) return falloBaseDatos("listar_horario", error);
  return exito(data.map(aFranja));
}

// Solo inicio y fin: el motivo interno no tiene permiso de lectura para nadie salvo la
// administradora (y solo mediante cierres_con_motivo).
export async function listarCierresCon(db: ClienteBD): Promise<Resultado<Cierre[]>> {
  const { data, error } = await db.from("cierres").select("id, inicio, fin").order("inicio");
  if (error) return falloBaseDatos("listar_cierres", error);
  return exito(data);
}

export async function obtenerReglasCon(db: ClienteBD): Promise<Resultado<ReglasReserva>> {
  const { data, error } = await db.rpc("reglas_reserva").single();
  if (error) return falloBaseDatos("reglas_reserva", error);
  return exito({
    zonaHoraria: data.zona_horaria,
    rejillaMinutos: data.rejilla_minutos,
    antelacionMinimaMinutos: data.antelacion_minima_minutos,
    diasVista: data.dias_vista,
    maxCitasActivas: data.max_citas_activas,
    antelacionCancelacionMinutos: data.antelacion_cancelacion_minutos,
  });
}

// ---------- Administración ----------

export async function crearFranjaCon(db: ClienteBD, entrada: unknown): Promise<Resultado<Franja>> {
  const datos = esquemaFranja.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { diaSemana, apertura, cierre } = datos.data;
  const { data, error } = await db
    .from("horarios")
    .insert({ dia_semana: diaSemana, apertura, cierre })
    .select("id, dia_semana, apertura, cierre")
    .single();
  if (error) return falloBaseDatos("crear_franja", error);
  return exito(aFranja(data));
}

export async function actualizarFranjaCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<Franja>> {
  const datos = esquemaActualizacionFranja.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { id, diaSemana, apertura, cierre } = datos.data;
  const { data, error } = await db
    .from("horarios")
    .update({ dia_semana: diaSemana, apertura, cierre })
    .eq("id", id)
    .select("id, dia_semana, apertura, cierre")
    .single();
  if (error) return falloBaseDatos("actualizar_franja", error);
  return exito(aFranja(data));
}

export async function eliminarFranjaCon(db: ClienteBD, entrada: unknown): Promise<Resultado<null>> {
  const datos = esquemaId.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { data, error } = await db.from("horarios").delete().eq("id", datos.data.id).select("id");
  if (error) return falloBaseDatos("eliminar_franja", error);
  return data.length === 1 ? exito(null) : fallo("no_encontrado");
}

export async function listarCierresAdminCon(db: ClienteBD): Promise<Resultado<CierreAdmin[]>> {
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { data, error } = await db.rpc("cierres_con_motivo");
  if (error) return falloBaseDatos("listar_cierres_admin", error);
  return exito(data.map(({ id, inicio, fin, motivo }) => ({ id, inicio, fin, motivo })));
}

// Crea el cierre y devuelve las citas activas que caen dentro, para avisar a la
// administradora. NO se cancelan solas: ella decide (llamar, mover o cancelar).
export async function crearCierreCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<{ cierre: CierreAdmin; citasAfectadas: CitaAdmin[] }>> {
  const datos = esquemaCierre.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { inicio, fin, motivo } = datos.data;

  const { data: cierre, error } = await db
    .from("cierres")
    .insert({ inicio, fin, motivo })
    .select("id, inicio, fin")
    .single();
  if (error) return falloBaseDatos("crear_cierre", error);

  const { data: citas, error: errorCitas } = await db
    .from("citas")
    .select(
      "id, inicio, fin, estado, servicio_nombre, precio_centimos, duracion_minutos, perfiles!inner(nombre, telefono)",
    )
    .in("estado", ["pendiente", "confirmada"])
    .lt("inicio", fin)
    .gt("fin", inicio)
    .order("inicio");
  if (errorCitas) return falloBaseDatos("citas_afectadas_por_cierre", errorCitas);

  return exito({
    cierre: { ...cierre, motivo },
    citasAfectadas: citas.map((fila) => ({
      id: fila.id,
      inicio: fila.inicio,
      fin: fila.fin,
      estado: fila.estado as CitaAdmin["estado"],
      servicioNombre: fila.servicio_nombre,
      precioCentimos: fila.precio_centimos,
      duracionMinutos: fila.duracion_minutos,
      cliente: { nombre: fila.perfiles.nombre, telefono: fila.perfiles.telefono },
    })),
  });
}

export async function eliminarCierreCon(db: ClienteBD, entrada: unknown): Promise<Resultado<null>> {
  const datos = esquemaId.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { data, error } = await db.from("cierres").delete().eq("id", datos.data.id).select("id");
  if (error) return falloBaseDatos("eliminar_cierre", error);
  return data.length === 1 ? exito(null) : fallo("no_encontrado");
}
