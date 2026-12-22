"use client";

import { useLayoutEffect, useRef } from "react";

// Con Cache Components, Next.js no desmonta las páginas al salir de ellas: las guarda ocultas
// (React <Activity>) con su estado, y al volver aparecen tal cual. Estas dos ayudas evitan
// que un formulario se quede «Enviando…» o con un mensaje viejo, y que los datos de una
// persona sigan en memoria cuando entra otra.

/** Al cambiar de persona (entrar, salir): carga completa, que borra todo lo guardado. */
export function irRecargando(ruta: string) {
  window.location.assign(ruta);
}

/**
 * Devuelve `alOcultar(reiniciar)`: tras un envío correcto, apunta qué hay que reiniciar
 * cuando la página se oculte. Si la persona sale sin enviar, lo que escribió se conserva.
 */
export function useReiniciarAlOcultar() {
  const pendiente = useRef<(() => void) | null>(null);
  useLayoutEffect(
    () => () => {
      const reiniciar = pendiente.current;
      pendiente.current = null;
      reiniciar?.();
    },
    [],
  );
  return (reiniciar: () => void) => {
    pendiente.current = reiniciar;
  };
}
