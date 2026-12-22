"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { Campo } from "@/compartido/ui/campo";
import { IconoAlerta, IconoTelefono } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import type { CitaAdmin } from "@/funcionalidades/citas/datos";
import { diaYHora, instanteEn, sumarDias, type Fecha } from "@/funcionalidades/citas/logica/fechas";
import {
  citasAfectadasPorCierre,
  crearCierre,
  eliminarCierre,
} from "@/funcionalidades/horario/acciones";
import type { CierreAdmin } from "@/funcionalidades/horario/datos";
import { describirCierre } from "../logica/periodos";
import { cuantas, telefonoLegible } from "../logica/textos";
import { BotonConfirmar } from "./boton-confirmar";

type Tipo = "dias" | "horas";
type Propuesta = { inicio: string; fin: string; motivo: string; afectadas: CitaAdmin[] };
type Errores = Partial<Record<"desde" | "hasta" | "fecha" | "de" | "a", string>>;

// Bloquear días u horas. Antes de guardar se buscan las citas que caen dentro: se enseñan
// con su teléfono y la peluquera decide. Nunca se cancelan solas.
export function GestorCierres({
  cierres,
  zona,
  hoy,
}: {
  cierres: CierreAdmin[];
  zona: string;
  hoy: Fecha;
}) {
  const router = useRouter();
  const formulario = useRef<HTMLFormElement>(null);
  const [tipo, setTipo] = useState<Tipo>("dias");
  const [errores, setErrores] = useState<Errores>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [propuesta, setPropuesta] = useState<Propuesta | null>(null);
  const [hecho, setHecho] = useState<{ texto: string; afectadas: CitaAdmin[] } | null>(null);

  function leer(datos: FormData): { inicio: string; fin: string } | Errores {
    const v = (k: string) => String(datos.get(k) ?? "");
    const e: Errores = {};
    if (tipo === "dias") {
      const desde = v("desde");
      const hasta = v("hasta") || desde;
      if (!desde) e.desde = "Elige el primer día.";
      else if (desde < hoy) e.desde = "Elige hoy o un día futuro.";
      if (desde && hasta < desde) e.hasta = "Debe ser igual o posterior al primer día.";
      if (Object.keys(e).length) return e;
      return {
        inicio: instanteEn(desde, "00:00", zona),
        fin: instanteEn(sumarDias(hasta, 1), "00:00", zona),
      };
    }
    const fecha = v("fecha");
    const de = v("de");
    const a = v("a");
    if (!fecha) e.fecha = "Elige el día.";
    else if (fecha < hoy) e.fecha = "Elige hoy o un día futuro.";
    if (!de) e.de = "Elige la hora de inicio.";
    if (!a) e.a = "Elige la hora de fin.";
    else if (de && a <= de) e.a = "Debe ser posterior a la hora de inicio.";
    if (Object.keys(e).length) return e;
    return { inicio: instanteEn(fecha, de, zona), fin: instanteEn(fecha, a, zona) };
  }

  async function revisar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const datos = new FormData(evento.currentTarget);
    const periodo = leer(datos);
    setHecho(null);
    setMensaje(null);
    if (!("inicio" in periodo)) {
      setErrores(periodo);
      return;
    }
    setErrores({});
    setEnviando(true);
    const afectadas = await citasAfectadasPorCierre(periodo);
    if (!afectadas.ok) {
      setEnviando(false);
      setMensaje(afectadas.mensaje);
      return;
    }
    const nueva = {
      ...periodo,
      motivo: String(datos.get("motivo") ?? "").trim(),
      afectadas: afectadas.datos,
    };
    if (afectadas.datos.length) {
      setEnviando(false);
      setPropuesta(nueva);
      return;
    }
    await bloquear(nueva);
  }

  async function bloquear({ inicio, fin, motivo }: Propuesta) {
    setEnviando(true);
    const resultado = await crearCierre({ inicio, fin, motivo });
    setEnviando(false);
    if (!resultado.ok) {
      setMensaje(resultado.campos?.motivo?.[0] ?? resultado.mensaje);
      return;
    }
    setPropuesta(null);
    setHecho({
      texto: describirCierre(resultado.datos.cierre, zona),
      afectadas: resultado.datos.citasAfectadas,
    });
    formulario.current?.reset();
    router.refresh();
  }

  return (
    <section aria-labelledby="titulo-cierres" className="grid content-start gap-4">
      <div className="grid gap-1">
        <h2 id="titulo-cierres" className="text-destacado font-bold text-tinta">
          Días y horas cerrados
        </h2>
        <p className="text-gris">
          Vacaciones, festivos o un rato libre: ese tiempo deja de ofrecerse.
        </p>
      </div>

      <form
        ref={formulario}
        noValidate
        onSubmit={revisar}
        aria-label="Bloquear días u horas"
        className="grid gap-4 rounded-panel border border-niebla bg-papel p-4 sm:p-5"
      >
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-[0.95rem] font-semibold">Qué quieres bloquear</legend>
          <div className="flex rounded-control border border-niebla p-1">
            {(
              [
                ["dias", "Días enteros"],
                ["horas", "Unas horas"],
              ] as const
            ).map(([valor, texto]) => (
              <label
                key={valor}
                className={unir(
                  "flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[3px] font-semibold has-focus-visible:outline-3 has-focus-visible:outline-grafito",
                  tipo === valor ? "bg-grafito text-papel" : "text-grafito hover:bg-humo",
                )}
              >
                <input
                  type="radio"
                  name="tipo"
                  value={valor}
                  checked={tipo === valor}
                  onChange={() => {
                    setTipo(valor);
                    setErrores({});
                    setPropuesta(null);
                  }}
                  className="sr-only"
                />
                {texto}
              </label>
            ))}
          </div>
        </fieldset>

        {tipo === "dias" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo
              etiqueta="Desde"
              name="desde"
              type="date"
              min={hoy}
              required
              defaultValue={hoy}
              error={errores.desde}
            />
            <Campo
              etiqueta="Hasta"
              name="hasta"
              type="date"
              min={hoy}
              ayuda="Incluido. Vacío: solo un día."
              error={errores.hasta}
            />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <Campo
              etiqueta="Día"
              name="fecha"
              type="date"
              min={hoy}
              required
              defaultValue={hoy}
              error={errores.fecha}
              className="sm:col-span-3"
            />
            <Campo etiqueta="De" name="de" type="time" step={900} required error={errores.de} />
            <Campo etiqueta="A" name="a" type="time" step={900} required error={errores.a} />
          </div>
        )}
        <Campo
          etiqueta="Motivo"
          name="motivo"
          maxLength={200}
          ayuda="Solo lo ves tú. Por ejemplo: vacaciones, formación, médico."
        />
        {mensaje ? <Aviso tipo="error">{mensaje}</Aviso> : null}

        {propuesta ? (
          <div
            role="alert"
            className="grid gap-3 rounded-panel border border-aviso/40 bg-aviso-fondo p-4"
          >
            <p className="flex items-start gap-2 font-bold text-aviso">
              <IconoAlerta className="mt-0.5 shrink-0" />
              Hay {cuantas(propuesta.afectadas.length, "cita", "citas")} en ese tiempo
            </p>
            <p className="text-grafito">
              No se cancelan solas. Si bloqueas, siguen en pie: llama a cada persona y cancélala o
              muévela desde Citas.
            </p>
            <ListaAfectadas citas={propuesta.afectadas} zona={zona} />
            <div className="flex flex-wrap gap-2">
              <Boton
                variante="oscuro"
                cargando={enviando}
                textoCargando="Bloqueando…"
                onClick={() => bloquear(propuesta)}
              >
                Bloquear igualmente
              </Boton>
              <Boton variante="secundario" disabled={enviando} onClick={() => setPropuesta(null)}>
                Cambiar fechas
              </Boton>
            </div>
          </div>
        ) : (
          <Boton
            type="submit"
            variante="oscuro"
            cargando={enviando}
            textoCargando="Comprobando…"
            className="sm:justify-self-start"
          >
            Bloquear
          </Boton>
        )}
      </form>

      <div aria-live="polite">
        {hecho ? (
          <Aviso tipo="exito" titulo="Bloqueado">
            <p>{hecho.texto}. Ya no se ofrece para reservar.</p>
            {hecho.afectadas.length ? (
              <div className="mt-2 grid gap-2">
                <p className="font-semibold">
                  Siguen en pie {cuantas(hecho.afectadas.length, "cita", "citas")}: avisa a cada
                  persona.
                </p>
                <ListaAfectadas citas={hecho.afectadas} zona={zona} />
              </div>
            ) : null}
          </Aviso>
        ) : null}
      </div>

      <h3 className="mt-2 text-lg font-bold text-tinta">Próximos cierres</h3>
      {cierres.length ? (
        <ul className="grid gap-2">
          {cierres.map((cierre) => (
            <li
              key={cierre.id}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-panel border border-niebla bg-papel px-4 py-3"
            >
              <span className="grid">
                <span className="font-semibold text-tinta">{describirCierre(cierre, zona)}</span>
                {cierre.motivo ? <span className="text-sm text-gris">{cierre.motivo}</span> : null}
              </span>
              <BotonConfirmar
                variante="fantasma"
                className="min-h-11 px-2"
                titulo="¿Quitar este cierre?"
                descripcion={
                  <p>{describirCierre(cierre, zona)}. Se volverán a ofrecer citas en ese tiempo.</p>
                }
                textoSi="Sí, quitar"
                textoCargando="Quitando…"
                accion={() => eliminarCierre({ id: cierre.id })}
                alTerminar={() => {
                  setHecho(null);
                  router.refresh();
                }}
              >
                Quitar<span className="sr-only"> el cierre: {describirCierre(cierre, zona)}</span>
              </BotonConfirmar>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-panel border border-dashed border-niebla px-5 py-6 text-center text-gris">
          No hay cierres previstos.
        </p>
      )}
    </section>
  );
}

function ListaAfectadas({ citas, zona }: { citas: CitaAdmin[]; zona: string }) {
  return (
    <ul className="grid gap-1.5">
      {citas.map((cita) => (
        <li key={cita.id} className="grid gap-0.5 rounded-control bg-papel px-3 py-2 text-grafito">
          <span className="font-semibold first-letter:uppercase">
            {diaYHora(cita.inicio, zona)}
          </span>
          <span>
            {cita.cliente.nombre} · {cita.servicioNombre}
          </span>
          {cita.cliente.telefono ? (
            <a
              href={`tel:${cita.cliente.telefono}`}
              className="inline-flex min-h-11 items-center gap-2 justify-self-start font-semibold tabular-nums underline underline-offset-4"
            >
              <IconoTelefono />
              <span className="sr-only">Llamar a {cita.cliente.nombre}: </span>
              {telefonoLegible(cita.cliente.telefono)}
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
