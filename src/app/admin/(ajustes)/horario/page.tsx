import type { Metadata } from "next";
import { Suspense } from "react";
import { ahoraMs } from "@/compartido/reloj";
import { hoyEn } from "@/funcionalidades/citas/logica/fechas";
import { listarCierresAdminCon, listarHorarioCon } from "@/funcionalidades/horario/datos";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { exigirPanel, tituloDelPanel } from "@/funcionalidades/panel/acceso";
import { EditorFranjas } from "@/funcionalidades/panel/ui/editor-franjas";
import { GestorCierres } from "@/funcionalidades/panel/ui/gestor-cierres";
import { EsqueletoLista, TituloPanel } from "@/funcionalidades/panel/ui/titulo-panel";

export const generateMetadata = (): Promise<Metadata> => tituloDelPanel("Horario");

export default function PaginaHorario() {
  return (
    <Suspense fallback={<EsqueletoLista filas={4} />}>
      <Horario />
    </Suspense>
  );
}

async function Horario() {
  const db = await exigirPanel();
  const [franjas, cierres, reglas, ahora] = await Promise.all([
    listarHorarioCon(db),
    listarCierresAdminCon(db),
    reglasReserva(),
    ahoraMs(),
  ]);
  if (!franjas.ok || !cierres.ok) throw new Error("No se pudo cargar el horario");
  const zona = reglas.zonaHoraria;
  return (
    <>
      <TituloPanel
        titulo="Horario y cierres"
        detalle="Cuándo se puede reservar y qué días cierras."
      />
      {/* Primero lo que se toca a menudo: cerrar una tarde. El horario semanal casi no cambia. */}
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-12">
        <GestorCierres
          cierres={cierres.datos.filter((c) => Date.parse(c.fin) > ahora)}
          zona={zona}
          hoy={hoyEn(zona, new Date(ahora))}
        />
        <EditorFranjas franjas={franjas.datos} />
      </div>
    </>
  );
}
