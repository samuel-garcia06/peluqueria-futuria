"use client";

import { Schibsted_Grotesk } from "next/font/google";
import { negocio } from "@/config/negocio";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted" });

// Solo aparece si falla la propia plantilla de la web; lleva su propio <html>.
export default function ErrorGlobal({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es" className={schibsted.variable}>
      <body className="grid min-h-dvh content-center">
        <title>{`Error | ${negocio.nombre}`}</title>
        <div className="mx-auto grid max-w-contenido gap-7 px-margen py-24">
          <p className="text-lg font-semibold text-gris">{negocio.nombre}</p>
          <h1 className="text-titular font-extrabold text-tinta">Algo no ha salido bien.</h1>
          <p className="max-w-[34rem] text-lg text-gris">
            Prueba otra vez en unos segundos o llámanos al {negocio.contacto.telefonoVisible}.
          </p>
          <div>
            <button
              type="button"
              onClick={retry}
              className="min-h-12 rounded-control bg-rotulador px-6 font-bold text-papel hover:bg-rotulador-oscuro focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-grafito"
            >
              Volver a intentarlo
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
