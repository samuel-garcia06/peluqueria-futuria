import Link from "next/link";
import { negocio } from "@/config/negocio";
import { RUTAS } from "@/compartido/rutas";
import { Logotipo } from "@/compartido/ui/logotipo";
import { horarioPublico } from "@/funcionalidades/horario/publico";
import { resumenHorario } from "@/funcionalidades/horario/logica/textos";
import { Horas } from "@/funcionalidades/horario/ui/horas";
import { AvisoDemo } from "./aviso-demo";
import { direccionCompleta, enlaceEmail, enlaceTelefono } from "../enlaces";

const enlace =
  "w-fit py-1 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito";
const columna = "grid content-start gap-1";
const titulo = "mb-1 font-bold text-tinta";

// Datos arriba y, como firma, el logotipo de lado a lado.
export async function Pie() {
  const horario = resumenHorario(await horarioPublico());
  return (
    <footer className="pie mt-auto border-t border-niebla bg-papel">
      <AvisoDemo />
      <div className="mx-auto max-w-contenido px-margen pt-[clamp(3rem,5vw,5.5rem)] pb-6">
        <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-9 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-[1.4fr_1.2fr_1.8fr_auto]">
          <div className={`${columna} max-sm:col-span-2`}>
            <h2 className={titulo}>Dónde</h2>
            <address className="py-1 text-gris not-italic">
              {direccionCompleta}
              <br />
              Barrio de {negocio.direccion.barrio}
            </address>
          </div>
          <div className={columna}>
            <h2 className={titulo}>Contacto</h2>
            <a href={enlaceTelefono} className={enlace}>
              {negocio.contacto.telefonoVisible}
            </a>
            <a href={enlaceEmail} className={enlace}>
              {negocio.contacto.email}
            </a>
            <a href={negocio.redes.instagram} className={enlace} rel="noopener" target="_blank">
              Instagram<span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          </div>
          <div className={`${columna} max-sm:order-last max-sm:col-span-2`}>
            <h2 className={titulo}>Horario</h2>
            <dl className="grid gap-1 py-1 text-gris">
              {[...horario, { dias: "Festivos", horas: "Cerrado" }].map((l) => (
                <div key={l.dias}>
                  <dt className="inline">{l.dias}: </dt>
                  <dd className="inline">
                    <Horas texto={l.horas} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <nav aria-label="Información legal" className={columna}>
            <h2 className={titulo}>Legal</h2>
            <Link href={RUTAS.avisoLegal} className={enlace}>
              Aviso legal
            </Link>
            <Link href={RUTAS.privacidad} className={enlace}>
              Privacidad
            </Link>
            <Link href={RUTAS.cookies} className={enlace}>
              Cookies
            </Link>
          </nav>
        </div>
        <div className="pie-firma" aria-hidden="true">
          <Logotipo className="text-tinta" />
        </div>
        <p className="text-sm text-gris">© {negocio.nombre}</p>
      </div>
    </footer>
  );
}
