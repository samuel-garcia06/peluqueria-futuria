import { negocio } from "@/config/negocio";
import { direccionCompleta } from "@/funcionalidades/web/enlaces";
import type { DatosEvento } from "./logica/calendario";
import { TEXTO_ESTADO } from "./logica/estados";
import type { CitaCliente } from "./datos";

/** Datos de la cita para «añadir al calendario». */
export const eventoDeCita = (cita: CitaCliente): DatosEvento => ({
  id: cita.id,
  inicio: cita.inicio,
  fin: cita.fin,
  titulo: `${cita.servicioNombre} en ${negocio.nombre}`,
  lugar: `${negocio.nombre}, ${direccionCompleta}`,
  descripcion: `Estado al reservar: ${TEXTO_ESTADO[cita.estado].toLowerCase()}. Si no puedes venir, cancélala desde tu cuenta o llámanos al ${negocio.contacto.telefonoVisible}.`,
});
