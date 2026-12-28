"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { IconoAbajo, IconoArriba, IconoMas } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import { cambiarActivoServicio, reordenarServicios } from "@/funcionalidades/servicios/acciones";
import type { ServicioAdmin } from "@/funcionalidades/servicios/datos";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { FormularioServicio } from "./formulario-servicio";

export function GestorServicios({ servicios }: { servicios: ServicioAdmin[] }) {
  const router = useRouter();
  const [editando, setEditando] = useState<number | "nuevo" | null>(null);
  // Orden mientras se guarda: se ve al instante y vuelve atrás si falla.
  const [ordenPropio, setOrdenPropio] = useState<number[] | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState<number | null>(null);
  const [, iniciar] = useTransition();

  const porId = new Map(servicios.map((s) => [s.id, s]));
  const lista = (ordenPropio ?? servicios.map((s) => s.id))
    .map((id) => porId.get(id))
    .filter((s): s is ServicioAdmin => !!s);
  const categorias = [...new Set(servicios.map((s) => s.categoria))];
  const ordenNuevo = Math.max(0, ...servicios.map((s) => s.orden)) + 10;

  const terminar = (texto: string) => {
    setEditando(null);
    setAviso({ tipo: "exito", texto });
    router.refresh();
  };

  function mover(indice: number, salto: -1 | 1) {
    const ids = lista.map((s) => s.id);
    const destino = indice + salto;
    if (destino < 0 || destino >= ids.length) return;
    [ids[indice], ids[destino]] = [ids[destino]!, ids[indice]!];
    setOrdenPropio(ids);
    setAviso(null);
    iniciar(async () => {
      const resultado = await reordenarServicios({ ids });
      if (!resultado.ok) setAviso({ tipo: "error", texto: resultado.mensaje });
      else router.refresh();
      setOrdenPropio(null);
    });
  }

  function alternar(servicio: ServicioAdmin) {
    setOcupado(servicio.id);
    setAviso(null);
    iniciar(async () => {
      const resultado = await cambiarActivoServicio({ id: servicio.id, activo: !servicio.activo });
      setOcupado(null);
      if (!resultado.ok) setAviso({ tipo: "error", texto: resultado.mensaje });
      else {
        setAviso({
          tipo: "exito",
          texto: resultado.datos.activo
            ? `«${servicio.nombre}» vuelve a verse en la web.`
            : `«${servicio.nombre}» ya no se ve en la web ni se puede reservar.`,
        });
        router.refresh();
      }
    });
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-gris">
          {servicios.filter((s) => s.activo).length} visibles de {servicios.length}. Las flechas
          cambian el orden en la web.
        </p>
        {editando === "nuevo" ? null : (
          <Boton variante="oscuro" onClick={() => setEditando("nuevo")}>
            <IconoMas />
            Nuevo servicio
          </Boton>
        )}
      </div>
      <div aria-live="polite">{aviso ? <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso> : null}</div>
      {editando === "nuevo" ? (
        <FormularioServicio
          categorias={categorias}
          ordenNuevo={ordenNuevo}
          alTerminar={terminar}
          alCancelar={() => setEditando(null)}
        />
      ) : null}

      {lista.length ? (
        <ol className="grid gap-2">
          {lista.map((servicio, i) => (
            <li key={servicio.id} className="grid gap-2">
              <div
                className={unir(
                  "grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-3 rounded-panel border p-3 sm:grid-cols-[auto_1fr_auto] sm:p-4",
                  servicio.activo
                    ? "border-niebla bg-papel"
                    : "border-dashed border-niebla bg-transparent",
                )}
              >
                <div className="grid">
                  <BotonFlecha
                    etiqueta={`Subir ${servicio.nombre}`}
                    desactivado={i === 0}
                    onClick={() => mover(i, -1)}
                  >
                    <IconoArriba />
                  </BotonFlecha>
                  <BotonFlecha
                    etiqueta={`Bajar ${servicio.nombre}`}
                    desactivado={i === lista.length - 1}
                    onClick={() => mover(i, 1)}
                  >
                    <IconoAbajo />
                  </BotonFlecha>
                </div>
                <div className="grid min-w-0 gap-0.5">
                  <h2
                    className={unir(
                      "text-lg font-bold",
                      servicio.activo ? "text-tinta" : "text-gris",
                    )}
                  >
                    {servicio.nombre}
                  </h2>
                  <p className="text-gris">
                    {servicio.categoria}, {formatearDuracion(servicio.duracionMinutos)},{" "}
                    <b className="font-semibold text-tinta">
                      {formatearPrecio(servicio.precioCentimos)}
                    </b>
                  </p>
                </div>
                <div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-1">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={servicio.activo}
                    disabled={ocupado === servicio.id}
                    onClick={() => alternar(servicio)}
                    className="flex min-h-11 items-center gap-2.5 rounded-control px-2 font-semibold focus-visible:outline-3 focus-visible:outline-grafito disabled:opacity-60"
                  >
                    <span
                      aria-hidden
                      className={unir(
                        "relative h-6 w-10 rounded-full transition-colors duration-(--media)",
                        servicio.activo ? "bg-exito" : "bg-niebla",
                      )}
                    >
                      <span
                        className={unir(
                          "absolute top-0.5 size-5 rounded-full bg-papel shadow transition-[left] duration-(--media) ease-salida",
                          servicio.activo ? "left-[1.125rem]" : "left-0.5",
                        )}
                      />
                    </span>
                    {servicio.activo ? "En la web" : "Oculto"}
                    <span className="sr-only">: {servicio.nombre}</span>
                  </button>
                  <Boton
                    variante="secundario"
                    tamano="compacto"
                    aria-expanded={editando === servicio.id}
                    onClick={() => setEditando(editando === servicio.id ? null : servicio.id)}
                  >
                    Editar<span className="sr-only"> {servicio.nombre}</span>
                  </Boton>
                </div>
              </div>
              {editando === servicio.id ? (
                <FormularioServicio
                  servicio={servicio}
                  categorias={categorias}
                  ordenNuevo={ordenNuevo}
                  alTerminar={terminar}
                  alCancelar={() => setEditando(null)}
                />
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-panel border border-dashed border-niebla px-5 py-8 text-center text-gris">
          Aún no hay servicios. Crea el primero para que se pueda reservar.
        </p>
      )}
    </div>
  );
}

function BotonFlecha({
  etiqueta,
  desactivado,
  onClick,
  children,
}: {
  etiqueta: string;
  desactivado: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desactivado}
      className="grid size-11 place-items-center rounded-control text-grafito hover:bg-humo focus-visible:outline-3 focus-visible:outline-grafito disabled:text-niebla disabled:hover:bg-transparent"
    >
      {children}
      <span className="sr-only">{etiqueta}</span>
    </button>
  );
}
