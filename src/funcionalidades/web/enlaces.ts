import { negocio } from "@/config/negocio";

// Secciones de la portada. Servicios va primero aunque la galería aparezca antes: es lo que
// más se busca.
export const SECCIONES = [
  { href: "/#servicios", texto: "Servicios" },
  { href: "/#galeria", texto: "Galería" },
  { href: "/#opiniones", texto: "Opiniones" },
  { href: "/#visitanos", texto: "Horario" },
] as const;

const { calle, codigoPostal, ciudad } = negocio.direccion;
export const direccionCompleta = `${calle}, ${codigoPostal} ${ciudad}`;

// Enlace externo a la ruta en Google Maps: no carga nada de terceros en nuestra web.
export const enlaceComoLlegar = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${negocio.nombre}, ${direccionCompleta}`,
)}`;

export const enlaceTelefono = `tel:${negocio.contacto.telefono}`;
export const enlaceWhatsapp = `https://wa.me/${negocio.contacto.whatsapp.replace(/\D/g, "")}`;
export const enlaceEmail = `mailto:${negocio.contacto.email}`;
