import Link from "next/link";
import { negocio } from "@/config/negocio";
import { RUTAS } from "@/compartido/rutas";
import { Logotipo } from "@/compartido/ui/logotipo";
import { horarioPublico } from "@/funcionalidades/horario/publico";
import { resumenHorario } from "@/funcionalidades/horario/logica/textos";
import { Horas } from "@/funcionalidades/horario/ui/horas";
import { direccionCompleta, enlaceEmail, enlaceTelefono } from "../enlaces";

const enlace =
  "underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none";

export async function Pie() {
  const horario = resumenHorario(await horarioPublico());
  return (
    <footer className="mt-auto border-t border-niebla bg-papel">
      <div className="mx-auto grid max-w-contenido gap-10 px-margen py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1.6fr_1fr]">
        <div className="grid content-start gap-3">
          <Logotipo className="mb-1 text-3xl text-tinta" />
          <address className="text-gris not-italic">
            {direccionCompleta}
            <br />
            Barrio de {negocio.direccion.barrio}
          </address>
        </div>
        <div className="grid content-start gap-2">
          <h2 className="font-bold">Contacto</h2>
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
        <div className="grid content-start gap-2">
          <h2 className="font-bold">Horario</h2>
          <dl className="grid gap-1 text-gris">
            {horario.map((l) => (
              <div key={l.dias}>
                <dt className="inline">{l.dias}: </dt>
                <dd className="inline">
                  <Horas texto={l.horas} />
                </dd>
              </div>
            ))}
            <div>
              <dt className="inline">Festivos: </dt>
              <dd className="inline">Cerrado</dd>
            </div>
          </dl>
        </div>
        <nav aria-label="Información legal" className="grid content-start gap-2">
          <h2 className="font-bold">Legal</h2>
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
      <div className="mx-auto max-w-contenido px-margen">
        <p className="border-t border-niebla py-6 text-sm text-gris">© {negocio.nombre}</p>
      </div>
    </footer>
  );
}
