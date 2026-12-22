import type { Metadata } from "next";
import { negocio } from "@/config/negocio";
import { PaginaLegal } from "@/funcionalidades/web/ui/pagina-legal";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: `Qué cookies usa la web de ${negocio.nombre}: solo las técnicas imprescindibles.`,
  alternates: { canonical: "/cookies" },
};

export default function Cookies() {
  return (
    <PaginaLegal titulo="Política de cookies">
      <h2>Solo cookies técnicas</h2>
      <p>
        Esta web no usa cookies de análisis, de publicidad ni de redes sociales, y no carga mapas ni
        otros contenidos de terceros. Por eso no te mostramos un aviso para aceptarlas.
      </p>
      <h2>Qué cookies usamos</h2>
      <ul>
        <li>
          Cookie de sesión (nombre que empieza por «sb-» y termina en «-auth-token»): solo se crea
          cuando inicias sesión y sirve para mantenerte dentro de tu cuenta de forma segura. Se
          borra al cerrar sesión.
        </li>
      </ul>
      <p>
        Son cookies estrictamente necesarias para el servicio que pides, exentas de consentimiento
        según el artículo 22.2 de la LSSI.
      </p>
      <h2>Cómo borrarlas</h2>
      <p>
        Puedes borrarlas cuando quieras desde la configuración de tu navegador. Si lo haces, se
        cerrará tu sesión.
      </p>
      <p>
        [Si más adelante se añade la verificación antibots de Cloudflare Turnstile u otro servicio,
        hay que actualizar esta página.]
      </p>
    </PaginaLegal>
  );
}
