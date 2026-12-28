import type { Metadata } from "next";
import { Suspense } from "react";
import { exigirPanel } from "@/funcionalidades/panel/acceso";
import { BarraPanel } from "@/funcionalidades/panel/ui/barra-panel";
import { RefrescoPanel } from "@/funcionalidades/panel/ui/refresco-panel";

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
    <div className="flex flex-1 flex-col bg-papel">
      <BarraPanel />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <RefrescoPanel />
    </div>
  );
}

function EsqueletoPanel() {
  return (
    <div aria-hidden className="grid flex-1 content-start gap-6 bg-papel p-6">
      <div className="h-11 animate-pulse rounded-control bg-espejo" />
      <div className="h-[70svh] animate-pulse rounded-panel bg-espejo" />
    </div>
  );
}
