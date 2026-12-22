// Único sitio con los datos del negocio. El horario y los servicios NO van aquí:
// viven en la base de datos para que la administradora los cambie desde el panel.
// EJEMPLO: todos los valores son inventados (ver docs/PENDIENTE.md).

export const negocio = {
  nombre: "Remolino Peluquería", // EJEMPLO
  nombreCorto: "Remolino", // EJEMPLO
  descripcion: "Peluquería de barrio en Ruzafa, Valencia: corte, color y peinado.", // EJEMPLO
  direccion: {
    calle: "Calle de Sueca 21", // EJEMPLO
    codigoPostal: "46006", // EJEMPLO
    ciudad: "Valencia", // EJEMPLO
    provincia: "Valencia", // EJEMPLO
    barrio: "Ruzafa", // EJEMPLO
    pais: "ES",
  },
  contacto: {
    // Formato internacional para enlaces tel: y wa.me; el visible es solo para mostrar.
    telefono: "+34600000000", // EJEMPLO
    telefonoVisible: "600 000 000", // EJEMPLO
    whatsapp: "+34600000000", // EJEMPLO
    email: "hola@remolino.example", // EJEMPLO
  },
  redes: {
    instagram: "https://www.instagram.com/remolino.peluqueria", // EJEMPLO
  },
  zonaHoraria: "Europe/Madrid",
} as const;

export type Negocio = typeof negocio;
