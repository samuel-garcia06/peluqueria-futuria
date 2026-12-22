import Link from "next/link";
import { negocio } from "@/config/negocio";
import { reservarServicio, SIN_PRECARGA } from "@/compartido/rutas";
import { IconoSiguiente } from "@/compartido/ui/iconos";
import { EncabezadoSeccion } from "@/funcionalidades/web/ui/encabezado-seccion";
import { enlaceTelefono } from "@/funcionalidades/web/enlaces";
import { formatearDuracion, formatearPrecio } from "../logica/formato";
import { serviciosPublicos } from "../publico";
import type { ServicioPublico } from "../datos";

function agrupar(servicios: ServicioPublico[]) {
  const grupos = new Map<string, ServicioPublico[]>();
  for (const s of servicios) grupos.set(s.categoria, [...(grupos.get(s.categoria) ?? []), s]);
  return [...grupos];
}

// Carta de servicios leída de la base de datos. Cada fila lleva a la reserva con ese
// servicio ya elegido.
export async function ListaServicios() {
  const grupos = agrupar(await serviciosPublicos());
  return (
    <section id="servicios" aria-labelledby="titulo-servicios" className="bg-papel py-seccion">
      <div className="mx-auto grid max-w-contenido gap-12 px-margen lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <div className="self-start lg:sticky lg:top-32">
          <EncabezadoSeccion id="titulo-servicios" titulo="Servicios y precios">
            <p>
              Pulsa el que quieras y pasas a la reserva con el servicio ya elegido. La duración es
              orientativa: nunca vamos con prisa.
            </p>
          </EncabezadoSeccion>
        </div>

        {grupos.length === 0 ? (
          <p className="text-lg">
            Estamos actualizando la carta. Llámanos al{" "}
            <a href={enlaceTelefono} className="font-semibold underline underline-offset-4">
              {negocio.contacto.telefonoVisible}
            </a>{" "}
            y te contamos.
          </p>
        ) : (
          <div className="grid gap-14">
            {grupos.map(([categoria, servicios]) => (
              <div key={categoria} className="al-entrar">
                <h3 className="border-b-2 border-grafito pb-3 text-destacado font-bold text-tinta">
                  {categoria}
                </h3>
                <ul className="divide-y divide-niebla">
                  {servicios.map((s) => (
                    <li key={s.id}>
                      <Link
                        href={reservarServicio(s.id)}
                        {...SIN_PRECARGA}
                        className="group -mx-3 grid grid-cols-[1fr_auto_auto] items-baseline gap-x-5 gap-y-1 rounded-control px-3 py-5 transition-colors duration-(--media) hover:bg-espejo focus-visible:outline-3 focus-visible:outline-grafito sm:gap-x-8"
                      >
                        <span className="text-lg font-bold text-tinta">{s.nombre}</span>
                        <span className="text-right text-lg font-bold text-tinta tabular-nums">
                          {formatearPrecio(s.precioCentimos)}
                        </span>
                        <span
                          aria-hidden="true"
                          className="row-span-2 self-center text-gris transition-[translate,color] duration-(--media) group-hover:translate-x-1 group-hover:text-rotulador"
                        >
                          <IconoSiguiente />
                        </span>
                        <span className="text-gris">{s.descripcion}</span>
                        <span className="text-right whitespace-nowrap text-gris tabular-nums">
                          {formatearDuracion(s.duracionMinutos)}
                        </span>
                        <span className="sr-only">. Reservar este servicio</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
