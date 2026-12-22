"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { IconoMas } from "@/compartido/ui/iconos";
import { actualizarFranja, crearFranja, eliminarFranja } from "@/funcionalidades/horario/acciones";
import type { Franja } from "@/funcionalidades/horario/datos";
import { esquemaFranja } from "@/funcionalidades/horario/logica/esquemas";
import { BotonConfirmar } from "./boton-confirmar";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const hora = (hhmm: string) => hhmm.replace(/^0/, "");

type Edicion = { dia: number; franja?: Franja };

export function EditorFranjas({ franjas }: { franjas: Franja[] }) {
  const router = useRouter();
  const [edicion, setEdicion] = useState<Edicion | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const terminar = (texto: string) => {
    setEdicion(null);
    setAviso(texto);
    router.refresh();
  };

  return (
    <section aria-labelledby="titulo-franjas" className="grid content-start gap-4">
      <div className="grid gap-1">
        <h2 id="titulo-franjas" className="text-destacado font-bold text-tinta">
          Horario semanal
        </h2>
        <p className="text-gris">
          Las horas en que se ofrecen citas. Cambiarlas no toca las citas ya reservadas.
        </p>
      </div>
      <div aria-live="polite">{aviso ? <Aviso tipo="exito">{aviso}</Aviso> : null}</div>
      <ul className="divide-y divide-humo rounded-panel border border-niebla bg-papel">
        {DIAS.map((nombre, i) => {
          const dia = i + 1;
          const delDia = franjas.filter((f) => f.diaSemana === dia);
          const editandoAqui = edicion?.dia === dia;
          return (
            <li key={dia} className="grid gap-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-tinta">{nombre}</h3>
                {editandoAqui && !edicion.franja ? null : (
                  <Boton
                    variante="fantasma"
                    onClick={() => {
                      setAviso(null);
                      setEdicion({ dia });
                    }}
                    className="min-h-11 text-[0.95rem]"
                  >
                    <IconoMas width={18} height={18} />
                    Añadir franja<span className="sr-only"> el {nombre.toLowerCase()}</span>
                  </Boton>
                )}
              </div>
              {delDia.length ? (
                <ul className="grid gap-2">
                  {delDia.map((franja) =>
                    edicion?.franja?.id === franja.id ? (
                      <li key={franja.id}>
                        <FormularioFranja
                          edicion={edicion}
                          nombreDia={nombre}
                          alTerminar={terminar}
                          alCancelar={() => setEdicion(null)}
                        />
                      </li>
                    ) : (
                      <li
                        key={franja.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-control bg-espejo px-3 py-1.5"
                      >
                        <span className="text-lg font-bold text-tinta tabular-nums">
                          {hora(franja.apertura)} – {hora(franja.cierre)}
                        </span>
                        <span className="flex gap-1">
                          <Boton
                            variante="secundario"
                            tamano="compacto"
                            onClick={() => {
                              setAviso(null);
                              setEdicion({ dia, franja });
                            }}
                          >
                            Editar
                            <span className="sr-only">
                              {" "}
                              {nombre} de {hora(franja.apertura)} a {hora(franja.cierre)}
                            </span>
                          </Boton>
                          <BotonConfirmar
                            variante="fantasma"
                            className="min-h-11 px-2"
                            titulo="¿Quitar esta franja?"
                            descripcion={
                              <p>
                                {nombre}, de {hora(franja.apertura)} a {hora(franja.cierre)}.
                                Dejarán de ofrecerse citas en ese horario; las ya reservadas se
                                mantienen.
                              </p>
                            }
                            textoSi="Sí, quitar"
                            textoCargando="Quitando…"
                            accion={() => eliminarFranja({ id: franja.id })}
                            alTerminar={() =>
                              terminar(`Franja del ${nombre.toLowerCase()} quitada.`)
                            }
                          >
                            Quitar
                          </BotonConfirmar>
                        </span>
                      </li>
                    ),
                  )}
                </ul>
              ) : editandoAqui ? null : (
                <p className="text-gris">Cerrado</p>
              )}
              {editandoAqui && !edicion.franja ? (
                <FormularioFranja
                  edicion={edicion}
                  nombreDia={nombre}
                  alTerminar={terminar}
                  alCancelar={() => setEdicion(null)}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function FormularioFranja({
  edicion,
  nombreDia,
  alTerminar,
  alCancelar,
}: {
  edicion: Edicion;
  nombreDia: string;
  alTerminar: (texto: string) => void;
  alCancelar: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const entrada = {
      diaSemana: edicion.dia,
      apertura: String(datos.get("apertura") ?? ""),
      cierre: String(datos.get("cierre") ?? ""),
    };
    const validacion = esquemaFranja.safeParse(entrada);
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa las horas.");
      return;
    }
    setEnviando(true);
    setError(null);
    const resultado = edicion.franja
      ? await actualizarFranja({ ...entrada, id: edicion.franja.id })
      : await crearFranja(entrada);
    setEnviando(false);
    if (!resultado.ok) {
      setError(resultado.campos?.cierre?.[0] ?? resultado.mensaje);
      return;
    }
    alTerminar(`Horario del ${nombreDia.toLowerCase()} guardado.`);
  }

  const campo =
    "min-h-12 w-full rounded-control border border-niebla bg-papel px-3 text-base text-tinta tabular-nums hover:border-grafito focus-visible:border-grafito focus-visible:ring-3 focus-visible:ring-grafito/20 focus-visible:outline-none";
  return (
    <form
      onSubmit={enviar}
      noValidate
      aria-label={`${edicion.franja ? "Editar franja" : "Nueva franja"}, ${nombreDia}`}
      className="grid gap-3 rounded-control border border-grafito p-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1.5 text-[0.95rem] font-semibold">
          Abre
          <input
            type="time"
            name="apertura"
            step={900}
            required
            defaultValue={edicion.franja?.apertura ?? "09:30"}
            className={campo}
          />
        </label>
        <label className="grid gap-1.5 text-[0.95rem] font-semibold">
          Cierra
          <input
            type="time"
            name="cierre"
            step={900}
            required
            defaultValue={edicion.franja?.cierre ?? "14:00"}
            className={campo}
          />
        </label>
      </div>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-error">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Boton
          type="submit"
          variante="oscuro"
          tamano="compacto"
          cargando={enviando}
          textoCargando="Guardando…"
        >
          Guardar
        </Boton>
        <Boton variante="secundario" tamano="compacto" onClick={alCancelar} disabled={enviando}>
          Cancelar
        </Boton>
      </div>
    </form>
  );
}
