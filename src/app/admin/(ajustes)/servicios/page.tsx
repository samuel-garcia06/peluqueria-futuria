import type { Metadata } from "next";
import { Suspense } from "react";
import { listarServiciosAdminCon } from "@/funcionalidades/servicios/datos";
import { exigirPanel, tituloDelPanel } from "@/funcionalidades/panel/acceso";
import { GestorServicios } from "@/funcionalidades/panel/ui/gestor-servicios";
import { EsqueletoLista, TituloPanel } from "@/funcionalidades/panel/ui/titulo-panel";

export const generateMetadata = (): Promise<Metadata> => tituloDelPanel("Servicios");

export default function PaginaServicios() {
  return (
    <Suspense fallback={<EsqueletoLista filas={5} />}>
      <Servicios />
    </Suspense>
  );
}

async function Servicios() {
  const servicios = await listarServiciosAdminCon(await exigirPanel());
  if (!servicios.ok) throw new Error("No se pudieron cargar los servicios");
  return (
    <>
      <TituloPanel
        titulo="Servicios y precios"
        detalle="Lo que se ve en la web y se puede reservar."
      />
      <GestorServicios servicios={servicios.datos} />
    </>
  );
}
