import { Cabecera } from "@/funcionalidades/web/ui/cabecera";
import { Telon } from "@/compartido/ui/telon";
import { Pie } from "@/funcionalidades/web/ui/pie";

export default function LayoutPublico({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-control bg-grafito px-4 py-3 font-semibold text-papel focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      <Cabecera />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Pie />
      <Telon />
    </>
  );
}
