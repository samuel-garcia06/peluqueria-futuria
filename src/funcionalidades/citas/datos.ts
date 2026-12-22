import "server-only";
import { exigirAdministradora, exigirUsuario } from "@/compartido/sesion";
import { exito, falloBaseDatos, falloValidacion, type Resultado } from "@/compartido/resultado";
import type { ClienteBD } from "@/compartido/supabase/cliente";
import {
  esquemaCambioEstado,
  esquemaCancelacion,
  esquemaCitaPropia,
  esquemaConsultaDias,
  esquemaConsultaHuecos,
  esquemaFiltroCitasAdmin,
  esquemaReserva,
  type EstadoCita,
} from "./logica/esquemas";

// Capa de datos de citas. Cada función recibe el cliente de Supabase (con o sin sesión),
// valida la entrada, comprueba quién llama y devuelve solo lo que la pantalla necesita.

export type CitaCliente = {
  id: string;
  inicio: string;
  fin: string;
  estado: EstadoCita;
  servicioNombre: string;
  precioCentimos: number;
  duracionMinutos: number;
};

export type CitaAdmin = CitaCliente & { cliente: { nombre: string; telefono: string | null } };

const COLUMNAS_CITA = "id, inicio, fin, estado, servicio_nombre, precio_centimos, duracion_minutos";
export const COLUMNAS_CITA_ADMIN = `${COLUMNAS_CITA}, perfiles!inner(nombre, telefono)`;

type FilaCita = {
  id: string;
  inicio: string;
  fin: string;
  estado: string;
  servicio_nombre: string;
  precio_centimos: number;
  duracion_minutos: number;
};

const aCitaCliente = (fila: FilaCita): CitaCliente => ({
  id: fila.id,
  inicio: fila.inicio,
  fin: fila.fin,
  // La base de datos solo admite estos estados (CHECK), así que el tipo es seguro.
  estado: fila.estado as EstadoCita,
  servicioNombre: fila.servicio_nombre,
  precioCentimos: fila.precio_centimos,
  duracionMinutos: fila.duracion_minutos,
});

export const aCitaAdmin = (
  fila: FilaCita & { perfiles: { nombre: string; telefono: string | null } },
): CitaAdmin => ({
  ...aCitaCliente(fila),
  cliente: { nombre: fila.perfiles.nombre, telefono: fila.perfiles.telefono },
});

// Horas libres para un servicio y un día. Pública: no requiere sesión.
export async function consultarHuecosCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<string[]>> {
  const datos = esquemaConsultaHuecos.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const { data, error } = await db.rpc("huecos_disponibles", {
    p_servicio_id: datos.data.servicioId,
    p_fecha: datos.data.fecha,
  });
  if (error) return falloBaseDatos("consultar_huecos", error);
  return exito(data.map((hueco) => new Date(hueco).toISOString()));
}

// Días (YYYY-MM-DD) con al menos un hueco libre en el rango. Pública, como los huecos.
export async function consultarDiasConHuecosCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<string[]>> {
  const datos = esquemaConsultaDias.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const { data, error } = await db.rpc("dias_con_huecos", {
    p_servicio_id: datos.data.servicioId,
    p_desde: datos.data.desde,
    p_hasta: datos.data.hasta,
  });
  if (error) return falloBaseDatos("consultar_dias", error);
  return exito(data);
}

export async function reservarCitaCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<CitaCliente>> {
  const datos = esquemaReserva.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const usuario = await exigirUsuario(db);
  if (!usuario.ok) return usuario;
  // El cliente, el precio y la duración los decide la base de datos, no esta entrada.
  const { data, error } = await db.rpc("reservar_cita", {
    p_servicio_id: datos.data.servicioId,
    p_inicio: datos.data.inicio,
  });
  if (error) return falloBaseDatos("reservar_cita", error);
  return exito(aCitaCliente(data));
}

export async function cancelarMiCitaCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<CitaCliente>> {
  const datos = esquemaCancelacion.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const usuario = await exigirUsuario(db);
  if (!usuario.ok) return usuario;
  const { data, error } = await db.rpc("cancelar_mi_cita", { p_cita_id: datos.data.citaId });
  if (error) return falloBaseDatos("cancelar_mi_cita", error);
  return exito(aCitaCliente(data));
}

export async function listarMisCitasCon(
  db: ClienteBD,
): Promise<Resultado<{ proximas: CitaCliente[]; pasadas: CitaCliente[] }>> {
  const usuario = await exigirUsuario(db);
  if (!usuario.ok) return usuario;
  const { data, error } = await db
    .from("citas")
    .select(COLUMNAS_CITA)
    .eq("cliente_id", usuario.datos.id) // RLS ya lo limita; el filtro deja clara la intención
    .order("inicio", { ascending: false })
    .limit(100);
  if (error) return falloBaseDatos("listar_mis_citas", error);

  const ahora = Date.now();
  const citas = data.map(aCitaCliente);
  const esProxima = (cita: CitaCliente) =>
    new Date(cita.inicio).getTime() >= ahora && ["pendiente", "confirmada"].includes(cita.estado);
  return exito({
    proximas: citas.filter(esProxima).reverse(), // la más cercana primero
    pasadas: citas.filter((cita) => !esProxima(cita)),
  });
}

// Una cita de quien llama (pantalla final y calendario). RLS impide leer citas ajenas: una
// cita de otra persona responde igual que una que no existe.
export async function obtenerMiCitaCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<CitaCliente>> {
  const datos = esquemaCitaPropia.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const usuario = await exigirUsuario(db);
  if (!usuario.ok) return usuario;
  const { data, error } = await db
    .from("citas")
    .select(COLUMNAS_CITA)
    .eq("id", datos.data.citaId)
    .eq("cliente_id", usuario.datos.id)
    .single();
  if (error) return falloBaseDatos("obtener_mi_cita", error);
  return exito(aCitaCliente(data));
}

export async function cambiarEstadoCitaCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<CitaCliente>> {
  const datos = esquemaCambioEstado.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { data, error } = await db.rpc("cambiar_estado_cita", {
    p_cita_id: datos.data.citaId,
    p_estado: datos.data.estado,
  });
  if (error) return falloBaseDatos("cambiar_estado_cita", error);
  return exito(aCitaCliente(data));
}

// Escapa los comodines de LIKE para que la búsqueda sea literal.
const literalLike = (texto: string) => texto.replace(/[\\%_]/g, (c) => `\\${c}`);

export async function listarCitasAdminCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<CitaAdmin[]>> {
  const datos = esquemaFiltroCitasAdmin.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;

  const { desde, hasta, estado, busqueda } = datos.data;
  let consulta = db
    .from("citas")
    .select(COLUMNAS_CITA_ADMIN)
    .lt("inicio", hasta)
    .gt("fin", desde)
    .order("inicio")
    .limit(500);
  if (estado) consulta = consulta.eq("estado", estado);
  // Si solo hay cifras (y espacios o +), se busca por teléfono; si no, por nombre.
  const cifras = busqueda?.replace(/[\s().-]/g, "") ?? "";
  if (busqueda && /^\+?\d{3,}$/.test(cifras)) {
    consulta = consulta.ilike("perfiles.telefono", `%${literalLike(cifras)}%`);
  } else if (busqueda) {
    consulta = consulta.ilike("perfiles.nombre", `%${literalLike(busqueda)}%`);
  }

  const { data, error } = await consulta;
  if (error) return falloBaseDatos("listar_citas_admin", error);
  return exito(data.map(aCitaAdmin));
}
