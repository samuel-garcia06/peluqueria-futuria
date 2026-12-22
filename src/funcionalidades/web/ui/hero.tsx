import Image from "next/image";
import { negocio } from "@/config/negocio";
import { RUTAS, SIN_PRECARGA } from "@/compartido/rutas";
import { EnlaceBoton } from "@/compartido/ui/boton";
import corteTijera from "@/compartido/fotos/corte-tijera.jpg";
import { enlaceTelefono } from "../enlaces";

// Alinea el texto con el contenido de la cabecera aunque la foto llegue hasta el borde.
const margenAlineado =
  "px-margen lg:pl-[max(var(--spacing-margen),calc((100vw-var(--container-contenido))/2+var(--spacing-margen)))]";

export function Hero() {
  return (
    <section className="grid lg:h-[calc(100svh-4.5rem)] lg:max-h-[64rem] lg:min-h-[38rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="relative order-1 aspect-[6/5] overflow-hidden bg-humo sm:aspect-[16/10] lg:order-2 lg:aspect-auto">
        <Image
          src={corteTijera}
          alt="Una peluquera corta con tijera un mechón de pelo largo que sujeta entre los dedos"
          fill
          preload
          placeholder="blur"
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="animate-revela object-cover object-bottom brightness-[1.03] contrast-[1.08] grayscale"
        />
      </div>
      <div
        className={`order-2 flex flex-col gap-6 pt-7 pb-14 lg:order-1 lg:justify-end lg:gap-7 lg:pr-12 lg:pb-[clamp(3rem,9vh,6rem)] ${margenAlineado}`}
      >
        <h1 className="text-titular font-extrabold text-balance text-tinta [word-spacing:0.06em]">
          <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
            <span className="inline-block animate-emerge">Cercanos en el trato,</span>
          </span>
          <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
            <span className="inline-block animate-emerge [animation-delay:100ms]">
              precisos en la tijera.
            </span>
          </span>
        </h1>
        <div className="flex animate-aparece flex-wrap items-center gap-x-6 gap-y-3 [animation-delay:300ms]">
          <EnlaceBoton href={RUTAS.reservar} {...SIN_PRECARGA} tamano="grande">
            Reservar cita
          </EnlaceBoton>
          <a
            href={enlaceTelefono}
            className="py-2 font-semibold underline decoration-1 underline-offset-[6px] hover:decoration-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito"
          >
            o llama al {negocio.contacto.telefonoVisible}
          </a>
        </div>
        <p className="max-w-[30rem] animate-aparece text-lg text-gris [animation-delay:400ms]">
          Peluquería en {negocio.direccion.barrio}. Antes de cortar hablamos de tu pelo, de tu
          rutina y de lo que no quieres. Luego cortamos lo justo.
        </p>
      </div>
    </section>
  );
}
