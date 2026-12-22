import { negocio } from "@/config/negocio";
import { estilosBoton } from "@/compartido/ui/boton";
import { IconoTelefono, IconoUbicacion } from "@/compartido/ui/iconos";
import { cierresPublicos, horarioPublico } from "@/funcionalidades/horario/publico";
import { PanelHorario } from "@/funcionalidades/horario/ui/panel-horario";
import { enlaceComoLlegar, enlaceEmail, enlaceTelefono, enlaceWhatsapp } from "../enlaces";
import { EncabezadoSeccion } from "./encabezado-seccion";

// inline-block + py-1: área táctil de al menos 24 px de alto (WCAG 2.2, criterio 2.5.8).
const enlace =
  "inline-block py-1 font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

export async function Ubicacion() {
  const [franjas, cierres] = await Promise.all([horarioPublico(), cierresPublicos()]);
  return (
    <section id="visitanos" aria-labelledby="titulo-visitanos" className="py-seccion">
      <div className="mx-auto grid max-w-contenido gap-14 px-margen lg:grid-cols-2 lg:gap-24">
        <div className="grid content-start gap-10">
          <EncabezadoSeccion id="titulo-visitanos" titulo="Ven a vernos">
            <p>
              En el barrio de {negocio.direccion.barrio}. Pulsa «Cómo llegar» y se abre la ruta en
              tu aplicación de mapas.
            </p>
          </EncabezadoSeccion>
          <address className="al-entrar grid gap-4 text-lg not-italic">
            <p className="flex gap-3">
              <IconoUbicacion className="mt-1 shrink-0" />
              <span>
                {negocio.direccion.calle}
                <br />
                {negocio.direccion.codigoPostal} {negocio.direccion.ciudad}
              </span>
            </p>
            <p className="flex gap-3">
              <IconoTelefono className="mt-2 shrink-0" />
              <span>
                <a href={enlaceTelefono} className={enlace}>
                  {negocio.contacto.telefonoVisible}
                </a>
                <span className="text-gris">, también por </span>
                <a href={enlaceWhatsapp} className={enlace} rel="noopener" target="_blank">
                  WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </span>
            </p>
            <p className="pl-8">
              <a href={enlaceEmail} className={enlace}>
                {negocio.contacto.email}
              </a>
            </p>
          </address>
          <div className="al-entrar flex flex-wrap gap-3">
            <a
              href={enlaceComoLlegar}
              rel="noopener"
              target="_blank"
              className={estilosBoton("secundario")}
            >
              Cómo llegar<span className="sr-only"> (abre Google Maps en otra pestaña)</span>
            </a>
            <a href={enlaceTelefono} className={estilosBoton("secundario")}>
              Llamar
            </a>
          </div>
        </div>
        <div className="al-entrar grid content-start gap-6 lg:pt-3">
          <h3 className="text-destacado font-bold text-tinta">Horario</h3>
          <PanelHorario franjas={franjas} cierres={cierres} zona={negocio.zonaHoraria} />
        </div>
      </div>
    </section>
  );
}
