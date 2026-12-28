import Image from "next/image";
import heroe from "@/compartido/fotos/heroe.jpg";
import { RUTAS } from "@/compartido/rutas";
import { EnlaceBoton } from "@/compartido/ui/boton";
import { unir } from "@/compartido/ui/unir";
import { negocio } from "@/config/negocio";

const LINEAS = ["Cercanos", "en el trato,", "precisos", "en la tijera."];

const Lineas = () =>
  LINEAS.map((linea, i) => (
    <span key={linea} style={{ "--i": i } as React.CSSProperties}>
      <span>{linea}</span>{" "}
    </span>
  ));

// La foto se pinta varias veces con recortes distintos, pero se descarga una sola.
function Foto({ alt = "", principal = false }: { alt?: string; principal?: boolean }) {
  return (
    <Image
      src={heroe}
      alt={alt}
      fill
      preload={principal}
      fetchPriority={principal ? "high" : undefined}
      loading={principal ? undefined : "eager"}
      // Es lo primero que se ve: algo más comprimida que el resto para que llegue antes.
      quality={65}
      sizes="max(100vw, 72vh)"
      className="object-cover object-[52%_80%]"
    />
  );
}

// Una línea corta la foto, la parte izquierda se aparta y deja paso al titular, que cruza el
// corte y cambia de negro a blanco. Todo es CSS (src/app/estilos/heroe.css): no espera a
// JavaScript y, con «menos movimiento», aparece ya abierto.
export function Hero() {
  const titular = "heroe-titular titular";
  return (
    <section className="heroe" aria-labelledby="titulo-portada">
      <h1 id="titulo-portada" className={unir(titular, "text-tinta")}>
        <Lineas />
      </h1>
      <div className="heroe-foto">
        <Foto
          principal
          alt="Una peluquera corta con tijera un mechón de pelo largo que sujeta entre los dedos"
        />
      </div>
      <div className="heroe-raya" />
      <div className="heroe-foto2">
        <Foto />
      </div>
      {/* Segunda copia del titular, en blanco y solo sobre la foto; no se lee en voz alta. */}
      <div className="heroe-claro" aria-hidden="true">
        <p className={titular}>
          <Lineas />
        </p>
      </div>
      <div className="heroe-pie">
        <EnlaceBoton
          href={RUTAS.reservar}
          tamano="grande"
          className="sm:min-h-16 sm:text-xl lg:min-h-[clamp(3.5rem,7.8svh,5.25rem)] lg:px-[1.6em] lg:text-[clamp(1.125rem,2.5svh,1.7rem)]"
        >
          Reservar cita
        </EnlaceBoton>
        <p className="mt-[clamp(0.9rem,3svh,2rem)] max-w-[9rem] font-medium text-gris max-[359px]:max-w-[6rem] sm:max-w-none sm:text-lg lg:text-[clamp(1rem,2svh,1.375rem)]">
          Peluquería en {negocio.direccion.barrio}, {negocio.direccion.ciudad}
        </p>
      </div>
      <div className="heroe-trozo" aria-hidden="true">
        <Foto />
      </div>
      <div className="heroe-linea" />
    </section>
  );
}
