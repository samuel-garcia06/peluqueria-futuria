import { entorno } from "@/config/entorno";
import { negocio } from "@/config/negocio";
import { horarioPublico } from "@/funcionalidades/horario/publico";

const DIAS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Ficha HairSalon para buscadores (schema.org). Solo datos que existen de verdad en la
// configuración y en la base de datos: sin valoraciones ni reseñas inventadas.
export async function DatosEstructurados() {
  const url = entorno().NEXT_PUBLIC_SITE_URL;
  const franjas = await horarioPublico();
  const datos = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: negocio.nombre,
    description: negocio.descripcion,
    url,
    image: new URL("/opengraph-image.jpg", url).href,
    telephone: negocio.contacto.telefono,
    email: negocio.contacto.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: negocio.direccion.calle,
      postalCode: negocio.direccion.codigoPostal,
      addressLocality: negocio.direccion.ciudad,
      addressRegion: negocio.direccion.provincia,
      addressCountry: negocio.direccion.pais,
    },
    openingHoursSpecification: franjas.map((f) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DIAS[f.diaSemana - 1]}`,
      opens: f.apertura,
      closes: f.cierre,
    })),
    sameAs: [negocio.redes.instagram],
  };
  return (
    <script
      type="application/ld+json"
      // Se escapa «<» para que ningún texto pueda cerrar la etiqueta (recomendación de Next.js).
      dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }}
    />
  );
}
