import type { Metadata } from "next";
import { negocio } from "@/config/negocio";
import { direccionCompleta } from "@/funcionalidades/web/enlaces";
import { PaginaLegal } from "@/funcionalidades/web/ui/pagina-legal";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: `Qué datos personales trata ${negocio.nombre}, para qué y cuáles son tus derechos.`,
  alternates: { canonical: "/privacidad" },
};

export default function Privacidad() {
  const correo = <a href={`mailto:${negocio.contacto.email}`}>{negocio.contacto.email}</a>;
  return (
    <PaginaLegal titulo="Política de privacidad">
      <h2>Responsable</h2>
      <p>
        [Nombre y apellidos o razón social], con NIF [NIF] y domicilio en {direccionCompleta}.
        Puedes escribirnos a {correo}.
      </p>
      <h2>Qué datos tratamos</h2>
      <ul>
        <li>Al crear tu cuenta: nombre, teléfono, correo electrónico y contraseña (cifrada).</li>
        <li>Al reservar: el servicio, el día, la hora y el estado de tus citas.</li>
        <li>
          Si reservas por teléfono: el nombre y el teléfono que nos das, y los datos de esa cita. No
          te creamos ninguna cuenta.
        </li>
        <li>
          Datos técnicos mínimos para que la web funcione y sea segura (por ejemplo, la sesión).
        </li>
      </ul>
      <h2>Para qué los usamos y con qué base legal</h2>
      <ul>
        <li>
          Gestionar tu cuenta y tus citas, y avisarte si hay que cambiar una. Base legal: la
          relación que tú inicias al reservar, por la web o por teléfono (artículo 6.1.b del RGPD).
        </li>
        <li>
          Proteger la web frente a abusos. Base legal: nuestro interés legítimo (artículo 6.1.f).
        </li>
      </ul>
      <p>No enviamos publicidad ni tomamos decisiones automatizadas sobre ti.</p>
      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        Mientras mantengas tu cuenta. Si la borras, eliminamos tus datos salvo los que la ley nos
        obligue a conservar durante el plazo que marque. Los de quien reserva por teléfono los
        guardamos con la cita y los borramos si nos lo pide. [Revisar plazos concretos].
      </p>
      <h2>Quién más los trata</h2>
      <p>
        Proveedores que nos prestan el servicio técnico, con contrato de encargo de tratamiento:
      </p>
      <ul>
        <li>Supabase: base de datos y cuentas, en servidores de la Unión Europea (Irlanda).</li>
        <li>
          Cloudflare (Turnstile): comprueba que los formularios de cuenta los rellena una persona.
          Recibe datos técnicos del navegador, como la IP. [Revisar garantías aplicables].
        </li>
        <li>
          El servicio de envío de correo que se contrate para los mensajes de la cuenta
          (confirmación y cambio de contraseña). [Completar cuando se elija].
        </li>
        <li>
          Vercel: alojamiento de la web. Puede implicar transferencias fuera de la UE con las
          garantías que prevé el RGPD. [Revisar garantías aplicables].
        </li>
      </ul>
      <p>No vendemos ni cedemos tus datos a nadie más.</p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad de tus
        datos escribiendo a {correo}. Si crees que no los hemos tratado bien, puedes reclamar ante
        la Agencia Española de Protección de Datos (<a href="https://www.aepd.es">aepd.es</a>).
      </p>
    </PaginaLegal>
  );
}
