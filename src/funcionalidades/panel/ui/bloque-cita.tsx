"use client";

import type { Route } from "next";
import Link from "next/link";
import type { EstadoCita } from "@/funcionalidades/citas/logica/esquemas";
import { useCita } from "./cambios";
import { ESTADO_PANEL } from "./estado-cita";

export type DatosBloque = {
  id: string;
  estado: EstadoCita;
  nombre: string;
  servicio: string;
  inicio: string;
  fin: string;
  minutos: number;
  href: Route;
  abierta: boolean;
  filtro?: EstadoCita;
  /** Solo en la vista de día, donde hay sitio. */
  detalle?: { duracion: string; telefono: string };
};

// Una cita en el calendario. Es de cliente solo para cambiar de aspecto en cuanto se pulsa.
export function BloqueCita({ cita }: { cita: DatosBloque }) {
  const { estado } = useCita(cita.id, cita.estado);
  const { texto } = ESTADO_PANEL[estado];
  const { detalle } = cita;
  return (
    <Link
      href={cita.href}
      scroll={false}
      data-cita={cita.id}
      data-estado={estado}
      data-alto={cita.minutos < 45 ? "linea" : cita.minutos < 90 ? "medio" : "bloque"}
      // Con un filtro puesto, las demás no desaparecen: parecería que hay hueco.
      data-atenuada={(cita.filtro && cita.filtro !== estado) || undefined}
      aria-current={cita.abierta || undefined}
      aria-label={`${cita.inicio} ${cita.nombre}, ${cita.servicio}, hasta las ${cita.fin}, ${texto.toLowerCase()}`}
      className="cita estado"
    >
      <span className="quien">
        <b>{cita.inicio}</b> {cita.nombre}
      </span>
      {estado === "no_presentada" && !detalle ? <span className="falta">no vino</span> : null}
      <span className="que">
        {cita.servicio}
        {detalle ? `, ${detalle.duracion}` : null}
      </span>
      {detalle ? (
        <>
          <span className="telefono">{detalle.telefono}</span>
          <span className="como">{texto}</span>
        </>
      ) : null}
    </Link>
  );
}
