import Image from "next/image";
import type { ReactNode } from "react";
import { AvisoDemo } from "@/funcionalidades/web/ui/aviso-demo";
import secadoCepillo from "@/compartido/fotos/secado-cepillo.jpg";

// Marco común de las pantallas de cuenta (entrar, registro, recuperar…): formulario a la
// izquierda y, en ordenador, una foto a sangre.
export function MarcoCuenta({
  titulo,
  entradilla,
  children,
}: {
  titulo: string;
  entradilla?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid bg-papel lg:min-h-[calc(100svh-var(--cabecera-compacta))] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="grid content-center gap-9 px-(--margen-pagina) py-[clamp(3rem,6vw,6rem)]">
        <div className="grid max-w-[44rem] gap-4">
          <h1 className="titular text-seccion text-balance text-tinta">{titulo}</h1>
          {entradilla ? (
            <div className="max-w-[28rem] text-lg text-pretty text-gris">{entradilla}</div>
          ) : null}
        </div>
        <AvisoDemo enCaja />
        <div className="max-w-[28rem]">{children}</div>
      </div>
      {/* EJEMPLO: foto de banco (ver docs/PENDIENTE.md). En móvil no se descarga. */}
      <div className="relative bg-tinta max-lg:hidden">
        <Image
          src={secadoCepillo}
          alt=""
          fill
          sizes="42vw"
          className="object-cover contrast-105 grayscale"
        />
      </div>
    </div>
  );
}

/** Hueco con la forma de un formulario mientras carga (evita saltos de diseño). */
export function EsqueletoFormulario({ campos = 2 }: { campos?: number }) {
  return (
    <div aria-hidden className="grid gap-5">
      {Array.from({ length: campos }, (_, i) => (
        <div key={i} className="grid gap-1.5">
          <div className="h-5 w-24 rounded-control bg-humo" />
          <div className="h-14 rounded-control bg-humo" />
        </div>
      ))}
      <div className="h-14 rounded-control bg-humo" />
    </div>
  );
}
