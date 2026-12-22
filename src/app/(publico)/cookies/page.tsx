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
        otros contenidos de terceros con fines comerciales. Por eso no te mostramos un aviso para
        aceptarlas.
      </p>
      <h2>Qué cookies usamos</h2>
      <ul>
        <li>
          Cookie de sesión (nombre que empieza por «sb-» y termina en «-auth-token»): solo se crea
          cuando inicias sesión y sirve para mantenerte dentro de tu cuenta de forma segura. Se
          borra al cerrar sesión.
        </li>
        <li>
          Reserva a medias (almacenamiento local del navegador, «reserva-pendiente»): si eliges
          servicio, día y hora y vas a entrar o a crear tu cuenta, guardamos esa elección en tu
          navegador para no perderla. Se borra al confirmar la cita y caduca en 24 horas. No sale de
          tu dispositivo.
        </li>
      </ul>
      <h2>Verificación antibots</h2>
      <p>
        En los formularios de entrar, crear cuenta y recuperar la contraseña usamos Cloudflare
        Turnstile para comprobar que quien escribe es una persona y no un programa automático. No
        instala cookies; para hacer la comprobación, Cloudflare recibe datos técnicos del navegador
        (como la dirección IP y el tipo de navegador). Es necesario para proteger tu cuenta.
      </p>
      <p>
        Son cookies estrictamente necesarias para el servicio que pides, exentas de consentimiento
        según el artículo 22.2 de la LSSI.
      </p>
      <h2>Cómo borrarlas</h2>
      <p>
        Puedes borrarlas cuando quieras desde la configuración de tu navegador. Si lo haces, se
        cerrará tu sesión.
      </p>
    </PaginaLegal>
  );
}
