import { ListaServicios } from "@/funcionalidades/servicios/ui/lista-servicios";
import { AvisoDemo } from "@/funcionalidades/web/ui/aviso-demo";
import { DatosEstructurados } from "@/funcionalidades/web/ui/datos-estructurados";
import { Hero } from "@/funcionalidades/web/ui/hero";
import { LlamadaFinal } from "@/funcionalidades/web/ui/llamada-final";
import { Opiniones } from "@/funcionalidades/web/ui/opiniones";
import { SeccionGaleria } from "@/funcionalidades/web/ui/seccion-galeria";
import { Ubicacion } from "@/funcionalidades/web/ui/ubicacion";

export default function Portada() {
  return (
    <>
      <DatosEstructurados />
      <Hero />
      <AvisoDemo />
      <SeccionGaleria />
      <ListaServicios />
      <Opiniones />
      <Ubicacion />
      <LlamadaFinal />
    </>
  );
}
