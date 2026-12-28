"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { cancelarMiCita } from "../acciones";

// Cancelar una cita, con confirmación en un diálogo nativo (atrapa el foco y se cierra con
// Escape). La base de datos vuelve a comprobar el margen de cancelación.
export function BotonCancelar({ citaId, descripcion }: { citaId: string; descripcion: string }) {
  const router = useRouter();
  const dialogo = useRef<HTMLDialogElement>(null);
  const mantener = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function cancelar() {
    if (enviando) return;
    setEnviando(true);
    setError(null);
    const resultado = await cancelarMiCita({ citaId });
    setEnviando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    dialogo.current?.close();
    router.refresh();
  }

  return (
    <>
      <Boton
        variante="claro"
        className="justify-self-start"
        onClick={() => {
          setError(null);
          dialogo.current?.showModal();
          // React no pone el atributo autofocus en el HTML: el foco se lleva a mano a la
          // opción que no hace nada, para que pulsar Intro sin mirar no cancele la cita.
          mantener.current?.focus();
        }}
      >
        Cancelar cita<span className="sr-only">: {descripcion}</span>
      </Boton>
      <dialog
        ref={dialogo}
        aria-labelledby={`cancelar-${citaId}`}
        onClick={(e) => e.target === e.currentTarget && !enviando && dialogo.current?.close()}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-panel bg-papel p-0 text-grafito shadow-flotante backdrop:bg-tinta/40"
      >
        <div className="grid gap-5 p-6">
          <h2 id={`cancelar-${citaId}`} className="titular text-destacado text-tinta">
            ¿Cancelar esta cita?
          </h2>
          <p className="first-letter:uppercase">{descripcion}.</p>
          <p className="text-gris">El hueco quedará libre para otra persona.</p>
          {error ? <Aviso tipo="error">{error}</Aviso> : null}
          <div className="flex flex-wrap gap-3">
            <Boton
              variante="peligro"
              onClick={cancelar}
              cargando={enviando}
              textoCargando="Cancelando…"
            >
              Sí, cancelar
            </Boton>
            <Boton
              ref={mantener}
              variante="secundario"
              disabled={enviando}
              onClick={() => dialogo.current?.close()}
            >
              No, mantenerla
            </Boton>
          </div>
        </div>
      </dialog>
    </>
  );
}
