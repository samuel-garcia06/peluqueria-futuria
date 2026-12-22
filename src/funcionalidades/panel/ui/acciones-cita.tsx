"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Boton } from "@/compartido/ui/boton";
import { cambiarEstadoCita } from "@/funcionalidades/citas/acciones";
import type { EstadoCita } from "@/funcionalidades/citas/logica/esquemas";
import { BotonConfirmar } from "./boton-confirmar";

type Props = {
  cita: { id: string; estado: EstadoCita; cliente: string; cuando: string };
  /** Si la cita ya ha empezado (lo calcula el servidor con su hora). */
  empezada: boolean;
};

// Solo se ofrecen los cambios que la base de datos acepta: pendiente → confirmada o
// cancelada; confirmada → cancelada, y, cuando ya ha empezado, completada o no presentada.
export function AccionesCita({ cita, empezada }: Props) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [anuncio, setAnuncio] = useState("");

  const cambiar = (estado: EstadoCita) => cambiarEstadoCita({ citaId: cita.id, estado });
  const tras = (texto: string) => () => {
    setAnuncio(texto);
    router.refresh();
  };

  function enUnToque(estado: EstadoCita, texto: string) {
    setError(null);
    iniciar(async () => {
      const resultado = await cambiar(estado);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      tras(texto)();
    });
  }

  const activa = cita.estado === "pendiente" || cita.estado === "confirmada";
  if (!activa)
    return (
      <p className="sr-only" role="status">
        {anuncio}
      </p>
    );

  const detalle = (
    <p>
      {cita.cliente}, {cita.cuando}.
    </p>
  );

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        {cita.estado === "pendiente" ? (
          <Boton
            variante="oscuro"
            tamano="compacto"
            cargando={pendiente}
            textoCargando="Confirmando…"
            onClick={() => enUnToque("confirmada", "Cita confirmada.")}
          >
            Confirmar
          </Boton>
        ) : null}
        {cita.estado === "confirmada" && empezada ? (
          <>
            <Boton
              variante="oscuro"
              tamano="compacto"
              cargando={pendiente}
              textoCargando="Guardando…"
              onClick={() => enUnToque("completada", "Cita completada.")}
            >
              Completada
            </Boton>
            <BotonConfirmar
              titulo="¿Marcar que no vino?"
              descripcion={detalle}
              textoSi="Sí, no vino"
              textoCargando="Guardando…"
              accion={() => cambiar("no_presentada")}
              alTerminar={tras("Marcada como no presentada.")}
            >
              No vino
            </BotonConfirmar>
          </>
        ) : null}
        <BotonConfirmar
          variante={empezada ? "fantasma" : "secundario"}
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
          textoCargando="Cancelando…"
          accion={() => cambiar("cancelada")}
          alTerminar={tras("Cita cancelada.")}
        >
          Cancelar
        </BotonConfirmar>
      </div>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-error">
          {error}
        </p>
      ) : null}
      <p className="sr-only" role="status">
        {anuncio}
      </p>
    </div>
  );
}
