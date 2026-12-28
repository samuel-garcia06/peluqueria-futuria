import { negocio } from "@/config/negocio";

// Texto para el usuario de cada código de error. Los códigos de negocio los lanza la base de
// datos (supabase/migrations/…_funciones_citas.sql); el resto los pone el servidor.
// No se citan los límites (2 h, 24 h, 3 citas…): viven en la base de datos y la web los
// muestra leyendo reglas_reserva().
export const MENSAJES = {
  datos_no_validos: "Revisa los datos marcados.",
  sin_sesion: "Inicia sesión para continuar.",
  sin_permiso: "No tienes permiso para hacer esto.",
  perfil_incompleto: "Antes de reservar, completa tu nombre y teléfono en tu cuenta.",
  servicio_no_disponible: "Ese servicio ya no está disponible.",
  hueco_ocupado: "Ese hueco se acaba de ocupar, elige otro.",
  fuera_de_rejilla: "Esa hora no es válida. Elige una de las horas disponibles.",
  demasiado_pronto: "Esa hora ya no se puede reservar: hace falta más antelación.",
  en_el_pasado: "Esa hora ya ha pasado.",
  demasiado_lejos: "Todavía no se puede reservar tan adelante. Prueba una fecha más cercana.",
  fuera_de_horario: "Esa hora está fuera del horario del salón.",
  cerrado: "El salón está cerrado en esa fecha u hora.",
  limite_citas: "Ya tienes el máximo de citas pendientes. Cancela alguna o llámanos.",
  demasiadas_reservas:
    "Has hecho muchas reservas seguidas. Espera a mañana o llámanos y te ayudamos.",
  cita_no_encontrada: "No encontramos esa cita.",
  cita_no_activa: "Esa cita ya no está activa.",
  cancelacion_tardia: `Ya no se puede cancelar en línea. Llámanos al ${negocio.contacto.telefonoVisible} y lo arreglamos.`,
  transicion_no_valida: "Ese cambio de estado no es posible.",
  cita_no_iniciada: "La cita aún no ha empezado.",
  franja_solapada: "Esa franja se solapa con otra del mismo día.",
  no_encontrado: "No encontramos lo que buscas. Puede que ya no exista.",
  error_inesperado: "Algo ha fallado. Inténtalo de nuevo en unos minutos.",
} as const;

export type CodigoError = keyof typeof MENSAJES;

export const esCodigoError = (valor: string): valor is CodigoError => valor in MENSAJES;
