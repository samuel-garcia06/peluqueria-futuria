import type { Metadata } from "next";
import { Suspense } from "react";
import { exigirPanel } from "@/funcionalidades/panel/acceso";
import { BarraPanel } from "@/funcionalidades/panel/ui/barra-panel";
import { RefrescoAlVolver } from "@/funcionalidades/panel/ui/refresco-al-volver";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel" },
  robots: { index: false, follow: false },
};

// Todo el panel, navegación incluida, se pinta después de comprobar que quien entra es la
// administradora. Lo que se envía antes es solo un esqueleto gris sin textos del panel.
export default function LayoutPanel({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<EsqueletoPanel />}>
      <MarcoPanel>{children}</MarcoPanel>
    </Suspense>
  );
}

async function MarcoPanel({ children }: { children: React.ReactNode }) {
  await exigirPanel();
  return (
    <>
      <BarraPanel />
      <main
        id="contenido"
        className="mx-auto w-full max-w-6xl flex-1 px-margen pt-6 pb-28 lg:pt-10 lg:pb-16"
      >
        {children}
      </main>
      <RefrescoAlVolver />
    </>
  );
}

function EsqueletoPanel() {
  return (
    <div aria-hidden className="mx-auto grid w-full max-w-6xl gap-6 px-margen pt-20">
      <div className="h-10 w-48 animate-pulse rounded-panel bg-humo" />
      <div className="h-40 animate-pulse rounded-panel bg-humo" />
      <div className="h-64 animate-pulse rounded-panel bg-humo" />
    </div>
  );
}
