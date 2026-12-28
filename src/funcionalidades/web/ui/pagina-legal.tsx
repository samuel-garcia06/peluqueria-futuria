import type { ReactNode } from "react";
import { Aviso } from "@/compartido/ui/aviso";

// Plantilla de los textos legales. Son BORRADORES: deben revisarlos un profesional y los
// datos reales del titular antes de publicar (ver docs/PENDIENTE.md).
export function PaginaLegal({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="bg-papel">
      <article className="mx-auto grid max-w-contenido gap-x-[5vw] gap-y-10 px-margen py-[clamp(3rem,7vw,7rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="grid content-start gap-5 lg:sticky lg:top-[calc(var(--cabecera-compacta)+3rem)] lg:self-start">
          <h1 className="titular text-seccion text-balance text-tinta">{titulo}</h1>
          <p className="text-gris">Borrador del 22 de diciembre de 2026.</p>
        </div>
        <div className="grid max-w-lectura gap-10">
          <Aviso titulo="Borrador pendiente de revisión" className="bg-espejo">
            Este texto es un modelo orientativo y los datos entre corchetes son de ejemplo. Debe
            revisarlo un profesional antes de publicar la web.
          </Aviso>
          <div className="grid gap-5 text-lg leading-relaxed text-pretty [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-7 [&_h2]:titular [&_h2]:text-destacado [&_h2]:text-tinta [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-2">
            {children}
          </div>
        </div>
      </article>
    </div>
  );
}
