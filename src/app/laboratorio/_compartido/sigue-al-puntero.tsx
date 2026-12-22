"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  /** Grados que gira como máximo al llevar el ratón de un borde a otro. */
  giro?: number;
  /** Píxeles que se desplaza como máximo (negativo: en sentido contrario al ratón). */
  desplazamiento?: number;
};

// Respuesta suave al ratón con muelles de Motion (CSS no puede seguir al puntero).
// Solo con ratón: en pantallas táctiles no hay puntero que seguir. Se desactiva si la
// persona ha pedido menos movimiento en su sistema.
export function SigueAlPuntero({ children, className, giro = 0, desplazamiento = 0 }: Props) {
  const reducir = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const muelle = { stiffness: 50, damping: 16, mass: 0.8 };
  const sx = useSpring(x, muelle);
  const sy = useSpring(y, muelle);
  const rotate = useTransform(sx, (v) => v * giro);
  const tx = useTransform(sx, (v) => v * desplazamiento);
  const ty = useTransform(sy, (v) => v * desplazamiento);

  useEffect(() => {
    if (reducir) return;
    const mover = (evento: PointerEvent) => {
      if (evento.pointerType !== "mouse") return;
      x.set((evento.clientX / window.innerWidth) * 2 - 1);
      y.set((evento.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, [reducir, x, y]);

  return (
    <motion.div className={className} style={{ rotate, x: tx, y: ty }} aria-hidden="true">
      {children}
    </motion.div>
  );
}
