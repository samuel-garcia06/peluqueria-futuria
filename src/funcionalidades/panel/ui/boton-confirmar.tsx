"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Resultado } from "@/compartido/resultado";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton, type Tamano, type Variante } from "@/compartido/ui/boton";

type Props = {
  /** Texto del botón que abre la confirmación. */
  children: ReactNode;
  variante?: Variante;
  tamano?: Tamano;
  titulo: string;
  descripcion?: ReactNode;
  textoSi: string;
  textoNo?: string;
  textoCargando?: string;
  accion: () => Promise<Resultado<unknown>>;
  /** Tras hacerlo bien (por ejemplo, refrescar la pantalla). */
  alTerminar?: () => void;
  className?: string;
};

// Acción que no se puede deshacer: pide confirmación en un diálogo nativo (atrapa el foco y
// se cierra con Escape). El foco empieza en la opción que no hace nada.
export function BotonConfirmar({
  children,
  variante = "secundario",
  tamano = "compacto",
  titulo,
  descripcion,
  textoSi,
  textoNo = "No, volver",
  textoCargando = "Un momento…",
  accion,
  alTerminar,
  className,
}: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const volver = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    if (enviando) return;
    setEnviando(true);
    setError(null);
    const resultado = await accion();
    setEnviando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    dialogo.current?.close();
    alTerminar?.();
  }

  return (
    <>
      <Boton
        variante={variante}
        tamano={tamano}
        className={className}
        onClick={() => {
          setError(null);
          dialogo.current?.showModal();
          volver.current?.focus(); // React no escribe autofocus en el HTML
        }}
      >
        {children}
      </Boton>
      <dialog
        ref={dialogo}
        aria-label={titulo}
        onClick={(e) => e.target === e.currentTarget && !enviando && dialogo.current?.close()}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-panel bg-papel p-0 text-grafito shadow-flotante backdrop:bg-tinta/40"
      >
        <div className="grid gap-4 p-6">
          <h2 className="text-xl font-bold text-tinta">{titulo}</h2>
          {descripcion ? <div className="grid gap-2">{descripcion}</div> : null}
          {error ? <Aviso tipo="error">{error}</Aviso> : null}
          <div className="mt-1 flex flex-wrap gap-3">
            <Boton
              variante="peligro"
              onClick={confirmar}
              cargando={enviando}
              textoCargando={textoCargando}
            >
              {textoSi}
            </Boton>
            <Boton
              ref={volver}
              variante="secundario"
              disabled={enviando}
              onClick={() => dialogo.current?.close()}
            >
              {textoNo}
            </Boton>
          </div>
        </div>
      </dialog>
    </>
  );
}
