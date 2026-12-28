"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { IconoAnterior, IconoCerrar, IconoSiguiente } from "@/compartido/ui/iconos";
import { SIZES_VISOR, type FotoGaleria } from "./galeria";

const boton =
  "inline-flex size-12 items-center justify-center rounded-full bg-papel/10 text-papel transition-colors duration-(--media) hover:bg-papel/20 active:bg-papel/30 focus-visible:outline-3 focus-visible:outline-papel";

// Visor a pantalla completa. Teclado: flechas para pasar, Escape para cerrar.
// Táctil: deslizar a los lados (arrastre con Motion, que CSS no puede hacer).
export type PropsVisor = {
  fotos: FotoGaleria[];
  inicial: number;
  /** Nombre que une la foto con su miniatura en la transición del navegador. */
  nombre: string;
  /** Recibe la última foto vista. */
  onCerrar: (ultima: number) => void;
};

export default function Visor({ fotos, inicial, nombre, onCerrar }: PropsVisor) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [[indice, direccion], setPosicion] = useState<[number, number]>([inicial, 0]);
  const reducir = useReducedMotion();
  const total = fotos.length;
  const ir = (paso: number) => setPosicion(([i]) => [(i + paso + total) % total, paso]);
  const cerrar = () => onCerrar(indice);

  // Antes de pintar: la transición desde la miniatura necesita el diálogo ya abierto.
  useLayoutEffect(() => {
    dialogo.current?.showModal();
  }, []);

  const alSoltar = (_: unknown, { offset, velocity }: PanInfo) => {
    if (offset.x < -80 || velocity.x < -500) ir(1);
    else if (offset.x > 80 || velocity.x > 500) ir(-1);
  };

  const desplazamiento = reducir ? 0 : 48;
  const foto = fotos[indice]!;

  return (
    <dialog
      ref={dialogo}
      aria-label="Galería ampliada"
      onCancel={(e) => {
        e.preventDefault(); // Escape: que cierre con la misma transición que el botón
        cerrar();
      }}
      onClose={cerrar}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") ir(1);
        if (e.key === "ArrowLeft") ir(-1);
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-tinta p-0 text-papel backdrop:bg-tinta"
    >
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <p aria-live="polite" className="font-semibold tabular-nums">
            {indice + 1} de {total}
          </p>
          <button type="button" onClick={cerrar} autoFocus className={boton}>
            <IconoCerrar width={24} height={24} />
            <span className="sr-only">Cerrar galería</span>
          </button>
        </div>

        <div className="relative overflow-hidden">
          <AnimatePresence initial={false} custom={direccion}>
            <motion.figure
              key={indice}
              custom={direccion}
              initial={{ opacity: 0, x: direccion * desplazamiento }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -direccion * desplazamiento }}
              transition={{ duration: 0.28, ease: [0.16, 0.84, 0.24, 1] }}
              drag={total > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={alSoltar}
              className="absolute inset-0 m-0 grid cursor-grab touch-pan-y place-items-center active:cursor-grabbing"
            >
              <Image
                src={foto.foto}
                alt={foto.alt}
                sizes={SIZES_VISOR}
                placeholder="blur"
                draggable={false}
                style={{ viewTransitionName: nombre }}
                className="pointer-events-none h-auto max-h-full w-auto max-w-full select-none"
              />
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <button type="button" onClick={() => ir(-1)} className={boton}>
            <IconoAnterior width={24} height={24} />
            <span className="sr-only">Foto anterior</span>
          </button>
          <p className="max-w-xl text-center text-sm text-niebla sm:text-base">{foto.alt}</p>
          <button type="button" onClick={() => ir(1)} className={boton}>
            <IconoSiguiente width={24} height={24} />
            <span className="sr-only">Foto siguiente</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
