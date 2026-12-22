import { z } from "zod";

export type ErroresCampos = Partial<Record<string, string>>;

/** Primer error de cada campo, para mostrarlo bajo su casilla. */
export function erroresCampos(error: z.ZodError): ErroresCampos {
  const porCampo = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  return Object.fromEntries(
    Object.entries(porCampo).map(([campo, mensajes]) => [campo, mensajes?.[0]]),
  );
}

/** Lleva el foco al primer campo con error, para que el teclado y el lector lo encuentren. */
export function enfocarPrimerError(formulario: HTMLFormElement | null) {
  formulario?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
}
