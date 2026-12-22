import type { Metadata } from "next";
import { negocio } from "@/config/negocio";
import { direccionCompleta } from "@/funcionalidades/web/enlaces";
import { PaginaLegal } from "@/funcionalidades/web/ui/pagina-legal";

export const metadata: Metadata = {
  title: "Aviso legal",
  description: `Datos del titular y condiciones de uso de la web de ${negocio.nombre}.`,
  alternates: { canonical: "/aviso-legal" },
};

export default function AvisoLegal() {
  return (
    <PaginaLegal titulo="Aviso legal">
      <h2>Titular de la web</h2>
      <p>
        En cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de
        comercio electrónico (LSSI), estos son los datos del titular:
      </p>
      <ul>
        <li>Titular: [nombre y apellidos o razón social]</li>
        <li>NIF: [NIF]</li>
        <li>Nombre comercial: {negocio.nombre}</li>
        <li>Domicilio: {direccionCompleta}</li>
        <li>
          Correo: <a href={`mailto:${negocio.contacto.email}`}>{negocio.contacto.email}</a>
        </li>
        <li>Teléfono: {negocio.contacto.telefonoVisible}</li>
        <li>[Datos de inscripción en el Registro Mercantil, si es una sociedad]</li>
      </ul>
      <h2>Para qué sirve esta web</h2>
      <p>
        Informar sobre la peluquería, sus servicios, precios y horario, y permitir reservar y
        cancelar citas con una cuenta de cliente.
      </p>
      <h2>Condiciones de uso</h2>
      <p>
        Al usar la web te comprometes a hacerlo de buena fe y a no reservar citas que no vayas a
        usar. Las citas se rigen por las reglas que se muestran al reservar (antelación, cancelación
        y número máximo de citas).
      </p>
      <h2>Propiedad intelectual</h2>
      <p>
        Los textos, el diseño y el logotipo son de {negocio.nombre} o se usan con licencia. Las
        fotos proceden de bancos de imágenes con licencia de uso comercial o son propias. No se
        pueden copiar sin permiso.
      </p>
      <h2>Responsabilidad</h2>
      <p>
        Procuramos que la información sea correcta y esté al día, pero los precios y horarios pueden
        cambiar. Ante cualquier duda, llámanos antes de venir.
      </p>
      <h2>Ley aplicable</h2>
      <p>Esta web se rige por la legislación española.</p>
    </PaginaLegal>
  );
}
