import Image from "next/image";
import type { ReactNode } from "react";
import { negocio } from "@/config/negocio";
import salonSillones from "@/compartido/fotos/salon-sillones.jpg";
import { estilosBoton } from "@/compartido/ui/boton";
import { cierresPublicos, horarioPublico } from "@/funcionalidades/horario/publico";
import { PanelHorario } from "@/funcionalidades/horario/ui/panel-horario";
import { enlaceComoLlegar, enlaceEmail, enlaceTelefono, enlaceWhatsapp } from "../enlaces";

// inline-block + py-1: área táctil de al menos 24 px de alto (WCAG 2.2, criterio 2.5.8).
const enlace =
  "inline-block py-1 font-semibold wrap-anywhere underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito";

const Fila = ({ nombre, children }: { nombre: string; children: ReactNode }) => (
  <div className="grid grid-cols-[5.25rem_minmax(0,1fr)] gap-4 sm:grid-cols-[6.5rem_1fr]">
    <dt className="py-1 text-gris">{nombre}</dt>
    <dd className="min-w-0">{children}</dd>
  </div>
);

// La foto del salón a sangre y, al lado, lo primero que quiere saber quien va a venir: si está
// abierto. Sin mapa incrustado: «Cómo llegar» abre la ruta en la aplicación de mapas.
export async function Ubicacion() {
  const [franjas, cierres] = await Promise.all([horarioPublico(), cierresPublicos()]);
  return (
    <section
      id="visitanos"
      aria-labelledby="titulo-visitanos"
      className="grid grid-cols-1 bg-papel lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div className="visita-foto">
        {/* EJEMPLO: no es nuestro salón (ver docs/PENDIENTE.md). */}
        <Image
          src={salonSillones}
          alt="Sillones de peluquería frente a espejos redondos en una pared oscura"
          fill
          sizes="(min-width: 64rem) 42vw, 100vw"
          className="object-cover brightness-125 grayscale"
        />
        <h2 id="titulo-visitanos" className="titular text-seccion text-papel">
          Ven a vernos
        </h2>
      </div>
      <div className="grid min-w-0 grid-cols-1 content-center gap-[clamp(2.5rem,4vw,4rem)] py-[clamp(3.5rem,7vw,8rem)] pr-(--margen-pagina) max-lg:pl-margen lg:pl-[clamp(2.5rem,5vw,7rem)]">
        <PanelHorario franjas={franjas} cierres={cierres} zona={negocio.zonaHoraria} />
        <div className="grid grid-cols-1 gap-8 text-lg xl:grid-cols-[1fr_auto] xl:items-end">
          <address className="not-italic">
            <dl className="grid gap-1.5">
              <Fila nombre="Dirección">
                <p className="py-1 font-semibold text-tinta">
                  {negocio.direccion.calle}, {negocio.direccion.barrio}
                  <br />
                  {negocio.direccion.codigoPostal} {negocio.direccion.ciudad}
                </p>
              </Fila>
              <Fila nombre="Teléfono">
                <a href={enlaceTelefono} className={enlace}>
                  {negocio.contacto.telefonoVisible}
                </a>
                <span className="text-gris"> o </span>
                <a href={enlaceWhatsapp} className={enlace} rel="noopener" target="_blank">
                  WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </Fila>
              <Fila nombre="Email">
                <a href={enlaceEmail} className={enlace}>
                  {negocio.contacto.email}
                </a>
              </Fila>
            </dl>
          </address>
          <div className="flex flex-wrap gap-3">
            <a
              href={enlaceComoLlegar}
              rel="noopener"
              target="_blank"
              className={estilosBoton("oscuro", "grande")}
            >
              Cómo llegar<span className="sr-only"> (abre Google Maps en otra pestaña)</span>
            </a>
            <a href={enlaceTelefono} className={estilosBoton("secundario", "grande")}>
              Llamar
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
