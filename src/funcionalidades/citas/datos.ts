import "server-only";
import { exigirAdministradora, exigirUsuario } from "@/compartido/sesion";
import { exito, falloBaseDatos, falloValidacion, type Resultado } from "@/compartido/resultado";
import type { ClienteBD } from "@/compartido/supabase/cliente";
import {
  esquemaApuntar,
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

export type CitaAdmin = CitaCliente & {
  cliente: { nombre: string; telefono: string | null };
  /** La apuntó la administradora: esa persona no tiene cuenta. */
  porTelefono: boolean;
};

const COLUMNAS_CITA = "id, inicio, fin, estado, servicio_nombre, precio_centimos, duracion_minutos";
const COLUMNAS_CONTACTO = `${COLUMNAS_CITA}, contacto_nombre, contacto_telefono`;
// Sin !inner: las citas apuntadas por teléfono no tienen perfil y desaparecerían.
export const COLUMNAS_CITA_ADMIN = `${COLUMNAS_CONTACTO}, perfiles(nombre, telefono)`;
const COLUMNAS_CON_CUENTA = `${COLUMNAS_CONTACTO}, perfiles!inner(nombre, telefono)`;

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
  fila: FilaCita & {
    contacto_nombre: string | null;
    contacto_telefono: string | null;
    perfiles?: { nombre: string; telefono: string | null } | null;
  },
): CitaAdmin => ({
  ...aCitaCliente(fila),
  cliente: fila.perfiles
    ? { nombre: fila.perfiles.nombre, telefono: fila.perfiles.telefono }
    : { nombre: fila.contacto_nombre ?? "", telefono: fila.contacto_telefono },
  porTelefono: fila.contacto_nombre !== null,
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

/** Apunta una cita para quien llama por teléfono. Queda confirmada. */
export async function apuntarCitaCon(
  db: ClienteBD,
  entrada: unknown,
): Promise<Resultado<CitaCliente>> {
  const datos = esquemaApuntar.safeParse(entrada);
  if (!datos.success) return falloValidacion(datos.error);
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) return permiso;
  const { data, error } = await db.rpc("apuntar_cita", {
    p_servicio_id: datos.data.servicioId,
    p_inicio: datos.data.inicio,
    p_nombre: datos.data.nombre,
    p_telefono: datos.data.telefono,
  });
  if (error) return falloBaseDatos("apuntar_cita", error);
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
  const enPeriodo = <C extends string>(columnas: C) => {
    const consulta = db
      .from("citas")
      .select(columnas)
      .lt("inicio", hasta)
      .gt("fin", desde)
      .order("inicio")
      .limit(500);
    return estado ? consulta.eq("estado", estado) : consulta;
  };
  if (!busqueda) {
    const { data, error } = await enPeriodo(COLUMNAS_CITA_ADMIN);
    return error ? falloBaseDatos("listar_citas_admin", error) : exito(data.map(aCitaAdmin));
  }

  // Si solo hay cifras (y espacios o +), se busca por teléfono; si no, por nombre. Los datos
  // están en el perfil o, si se apuntó por teléfono, en la propia cita: una consulta para cada.
  const cifras = busqueda.replace(/[\s().-]/g, "");
  const porCifras = /^\+?\d{3,}$/.test(cifras);
  const campo = porCifras ? "telefono" : "nombre";
  const patron = `%${literalLike(porCifras ? cifras : busqueda)}%`;
  const [conCuenta, sinCuenta] = await Promise.all([
    enPeriodo(COLUMNAS_CON_CUENTA).ilike(`perfiles.${campo}`, patron),
    enPeriodo(COLUMNAS_CONTACTO).ilike(`contacto_${campo}`, patron),
  ]);
  const error = conCuenta.error ?? sinCuenta.error;
  if (error) return falloBaseDatos("buscar_citas_admin", error);
  return exito(
    [...conCuenta.data!.map(aCitaAdmin), ...sinCuenta.data!.map(aCitaAdmin)].sort(
      (a, b) => Date.parse(a.inicio) - Date.parse(b.inicio),
    ),
  );
}
