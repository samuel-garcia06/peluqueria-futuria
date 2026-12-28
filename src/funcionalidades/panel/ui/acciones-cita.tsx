"use client";

import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import type { EstadoCita } from "@/funcionalidades/citas/logica/esquemas";
import { BotonConfirmar } from "./boton-confirmar";
import { useCita } from "./cambios";
import { EtiquetaEstado } from "./estado-cita";

type Props = {
  cita: { id: string; estado: EstadoCita; cliente: string; cuando: string };
  /** Si la cita ya ha empezado (lo calcula el servidor con su hora). */
  empezada: boolean;
};

export function EstadoCitaAbierta({ cita }: Pick<Props, "cita">) {
  return <EtiquetaEstado estado={useCita(cita.id, cita.estado).estado} className="text-base" />;
}

// Solo se ofrecen los cambios que la base de datos acepta: pendiente → confirmada o
// cancelada; confirmada → cancelada, y, cuando ya ha empezado, completada o no presentada.
export function AccionesCita({ cita, empezada }: Props) {
  const { estado, fallo, cambiar } = useCita(cita.id, cita.estado);

  function hacer(nuevo: EstadoCita, anuncio: string) {
    cambiar(nuevo, anuncio);
    // El botón pulsado desaparece: el foco pasa al título de la ficha.
    requestAnimationFrame(() => document.getElementById("titulo-cita")?.focus());
  }
  const detalle = (
    <p>
      {cita.cliente}, {cita.cuando}.
    </p>
  );
  // El diálogo se cierra al momento; el resultado se ve en la ficha.
  const alConfirmar = (nuevo: EstadoCita, anuncio: string) => async () => {
    hacer(nuevo, anuncio);
    return { ok: true as const, datos: null };
  };

  return (
    <div className="grid gap-3">
      {fallo ? <Aviso tipo="error">{fallo}</Aviso> : null}
      {estado === "pendiente" ? (
        <Boton
          variante="oscuro"
          tamano="grande"
          onClick={() => hacer("confirmada", "Cita confirmada.")}
        >
          Confirmar cita
        </Boton>
      ) : null}
      {estado === "confirmada" && empezada ? (
        <div className="grid grid-cols-2 gap-3">
          <Boton variante="oscuro" onClick={() => hacer("completada", "Cita completada.")}>
            Completada
          </Boton>
          <BotonConfirmar
            tamano="normal"
            className="w-full"
            titulo="¿Marcar que no vino?"
            descripcion={detalle}
            textoSi="Sí, no vino"
            accion={alConfirmar("no_presentada", "Marcada como no presentada.")}
          >
            No vino
          </BotonConfirmar>
        </div>
      ) : null}
      {estado === "pendiente" || estado === "confirmada" ? (
        <BotonConfirmar
          variante="peligro-suave"
          tamano="normal"
          className="w-full"
          titulo="¿Cancelar esta cita?"
          descripcion={
            <>
              {detalle}
              <p className="text-gris">
                El hueco queda libre. La web no avisa a la clienta: llámala si hace falta.
              </p>
            </>
          }
          textoSi="Sí, cancelar"
          textoNo="No, mantenerla"
          accion={alConfirmar("cancelada", "Cita cancelada.")}
        >
          Cancelar cita
        </BotonConfirmar>
      ) : null}
    </div>
  );
}
