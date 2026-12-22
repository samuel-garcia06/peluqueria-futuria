import "server-only";
import { exigirAdministradora } from "@/compartido/sesion";
import { exito, falloBaseDatos, falloValidacion, type Resultado } from "@/compartido/resultado";
import type { ClienteBD } from "@/compartido/supabase/cliente";
import type { Database } from "@/compartido/supabase/tipos";
import {
  esquemaActivacionServicio,
  esquemaActualizacionServicio,
  esquemaOrdenServicios,
  esquemaServicio,
} from "./logica/esquemas";

export type ServicioPublico = {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  precioCentimos: number;
  duracionMinutos: number;
};

export type ServicioAdmin = ServicioPublico & { orden: number; activo: boolean };

const COLUMNAS_PUBLICAS = "id, nombre, descripcion, categoria, precio_centimos, duracion_minutos";
const COLUMNAS_ADMIN = `${COLUMNAS_PUBLICAS}, orden, activo`;

type FilaServicio = {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio_centimos: number;
  duracion_minutos: number;
};

export const aServicioPublico = (fila: FilaServicio): ServicioPublico => ({
  id: fila.id,
  nombre: fila.nombre,
  descripcion: fila.descripcion,
  categoria: fila.categoria,
  precioCentimos: fila.precio_centimos,
  duracionMinutos: fila.duracion_minutos,
});

const aServicioAdmin = (
  fila: FilaServicio & { orden: number; activo: boolean },
): ServicioAdmin => ({
  ...aServicioPublico(fila),
  orden: fila.orden,
  activo: fila.activo,
});

// Servicios activos. RLS ya oculta los inactivos a visitantes y clientes; el filtro
// también evita mostrárselos a la administradora en la web pública.
export async function listarServiciosActivosCon(
  db: ClienteBD,
): Promise<Resultado<ServicioPublico[]>> {
  const { data, error } = await db
    .from("servicios")
    .select(COLUMNAS_PUBLICAS)
    .eq("activo", true)
    .order("orden")
    .order("id");
  if (error) return falloBaseDatos("listar_servicios", error);
  return exito(data.map(aServicioPublico));
}

export async function listarServiciosAdminCon(db: ClienteBD): Promise<Resultado<ServicioAdmin[]>> {
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { data, error } = await db
    .from("servicios")
    .select(COLUMNAS_ADMIN)
    .order("orden")
    .order("id");
  if (error) return falloBaseDatos("listar_servicios_admin", error);
  return exito(data.map(aServicioAdmin));
}

type FilaActualizacion = Database["public"]["Tables"]["servicios"]["Update"];

type CamposServicio = {
  nombre: string;
  descripcion: string;
  categoria: string;
  precioCentimos: number;
  duracionMinutos: number;
  orden: number;
  activo: boolean;
};

// Nombres de la web → columnas de la base de datos. Solo incluye los campos presentes.
function aFila(campos: Partial<CamposServicio>): FilaActualizacion {
  const fila = {
    nombre: campos.nombre,
    descripcion: campos.descripcion,
    categoria: campos.categoria,
    precio_centimos: campos.precioCentimos,
    duracion_minutos: campos.duracionMinutos,
    orden: campos.orden,
    activo: campos.activo,
  };
  return Object.fromEntries(
    Object.entries(fila).filter(([, valor]) => valor !== undefined),
  ) as FilaActualizacion;
}

export async function crearServicioCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<ServicioAdmin>> {
  const datos = esquemaServicio.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { data, error } = await db
    .from("servicios")
    .insert({
      nombre: datos.data.nombre,
      descripcion: datos.data.descripcion,
      categoria: datos.data.categoria,
      precio_centimos: datos.data.precioCentimos,
      duracion_minutos: datos.data.duracionMinutos,
      orden: datos.data.orden,
      activo: datos.data.activo,
    })
    .select(COLUMNAS_ADMIN)
    .single();
  if (error) return falloBaseDatos("crear_servicio", error);
  return exito(aServicioAdmin(data));
}

export async function actualizarServicioCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<ServicioAdmin>> {
  const datos = esquemaActualizacionServicio.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { id, ...cambios } = datos.data;
  const { data, error } = await db
    .from("servicios")
    .update(aFila(cambios))
    .eq("id", id)
    .select(COLUMNAS_ADMIN)
    .single();
  if (error) return falloBaseDatos("actualizar_servicio", error);
  return exito(aServicioAdmin(data));
}

export async function cambiarActivoServicioCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<ServicioAdmin>> {
  const datos = esquemaActivacionServicio.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  return actualizarServicioCon(db, datos.data);
}

export async function reordenarServiciosCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<null>> {
  const datos = esquemaOrdenServicios.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  // De 10 en 10 para poder intercalar a mano si hiciera falta. Pocos servicios: en serie.
  for (const [posicion, id] of datos.data.ids.entries()) {
    const { error } = await db
      .from("servicios")
      .update({ orden: (posicion + 1) * 10 })
      .eq("id", id);
    if (error) return falloBaseDatos("reordenar_servicios", error);
  }
  return exito(null);
}
