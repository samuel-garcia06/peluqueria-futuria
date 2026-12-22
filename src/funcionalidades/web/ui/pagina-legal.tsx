import type { ReactNode } from "react";
import { Aviso } from "@/compartido/ui/aviso";

// Plantilla de los textos legales. Son BORRADORES: deben revisarlos un profesional y los
// datos reales del titular antes de publicar (ver docs/PENDIENTE.md).
export function PaginaLegal({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-contenido px-margen">
      <article className="grid max-w-lectura gap-8 py-16 sm:py-24">
        <h1 className="text-seccion font-extrabold text-tinta">{titulo}</h1>
        <Aviso titulo="Borrador pendiente de revisión">
          Este texto es un modelo orientativo y los datos entre corchetes son de ejemplo. Debe
          revisarlo un profesional antes de publicar la web.
        </Aviso>
        <div className="grid gap-5 text-lg leading-relaxed [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-6 [&_h2]:text-destacado [&_h2]:font-bold [&_h2]:text-tinta [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-2">
          {children}
        </div>
        <p className="text-sm text-gris">Borrador del 22 de diciembre de 2026.</p>
      </article>
    </div>
  );
}
