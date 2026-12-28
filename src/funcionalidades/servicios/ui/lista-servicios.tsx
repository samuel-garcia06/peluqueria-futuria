import { negocio } from "@/config/negocio";
import { enlaceTelefono } from "@/funcionalidades/web/enlaces";
import type { ServicioPublico } from "../datos";
import { serviciosPublicos } from "../publico";
import { CartaServicios } from "./carta-servicios";

function agrupar(servicios: ServicioPublico[]) {
  const grupos = new Map<string, ServicioPublico[]>();
  for (const s of servicios) grupos.set(s.categoria, [...(grupos.get(s.categoria) ?? []), s]);
  return [...grupos].map(([categoria, lista]) => ({ categoria, servicios: lista }));
}

// Carta leída de la base de datos. Todos los servicios van en el HTML aunque solo se vea una
// categoría cada vez.
export async function ListaServicios() {
  const grupos = agrupar(await serviciosPublicos());
  return (
    <section id="servicios" aria-labelledby="titulo-servicios" className="bg-papel">
      <h2 id="titulo-servicios" className="sr-only">
        Servicios y precios
      </h2>
      {grupos.length === 0 ? (
        <p className="mx-auto max-w-contenido px-margen py-seccion text-destacado">
          Estamos actualizando la carta. Llámanos al{" "}
          <a href={enlaceTelefono} className="font-semibold underline underline-offset-4">
            {negocio.contacto.telefonoVisible}
          </a>{" "}
          y te contamos.
        </p>
      ) : (
        <CartaServicios grupos={grupos} />
      )}
    </section>
  );
}
