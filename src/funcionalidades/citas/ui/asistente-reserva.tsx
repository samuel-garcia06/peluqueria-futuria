"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Resultado } from "@/compartido/resultado";
import { useReiniciarAlOcultar } from "@/compartido/navegacion";
import { RUTAS, citaConfirmada, conVuelta } from "@/compartido/rutas";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton, EnlaceBoton } from "@/compartido/ui/boton";
import { unir } from "@/compartido/ui/unir";
import type { ServicioPublico } from "@/funcionalidades/servicios/datos";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { reservarCita } from "../acciones";
import { diaLargo, horaEn, mesDe, sumarDias, type Fecha, type Mes } from "../logica/fechas";
import { CalendarioDias } from "./calendario-dias";
import {
  borrarEleccion,
  eleccionGuardadaCruda,
  guardarEleccion,
  interpretarEleccion,
} from "./reserva-pendiente";
import { ResumenReserva } from "./resumen-reserva";
import { SelectorHora } from "./selector-hora";

export type PropsAsistente = {
  servicios: ServicioPublico[];
  zona: string;
  hoy: Fecha;
  diasVista: number;
  horasCancelacion: number;
  conSesion: boolean;
  /** Hora del servidor al preparar la página: para descartar elecciones guardadas viejas. */
  ahora: number;
  inicial: { servicio: number | null; dia: Fecha | null; hora: string | null };
};

type Eleccion = PropsAsistente["inicial"];
type Paso = 1 | 2 | 3;
type AvisoReserva = { tipo: "error" | "info"; texto: string; enlace?: "cuenta" } | null;

const pasoDe = (e: Eleccion): Paso => (!e.servicio ? 1 : !e.hora ? 2 : 3);

const PASOS = ["Servicio", "Día y hora", "Confirmar"] as const;

function urlDe(e: Eleccion) {
  const p = new URLSearchParams();
  if (e.servicio) p.set("servicio", String(e.servicio));
  if (e.dia) p.set("dia", e.dia);
  if (e.hora) p.set("hora", e.hora);
  const consulta = p.toString();
  return consulta ? `${RUTAS.reservar}?${consulta}` : RUTAS.reservar;
}

function eleccionDeUrl(): Eleccion {
  const p = new URLSearchParams(window.location.search);
  const servicio = Number(p.get("servicio"));
  return {
    servicio: Number.isInteger(servicio) && servicio > 0 ? servicio : null,
    dia: p.get("dia"),
    hora: p.get("hora"),
  };
}

async function pedir<T>(url: string): Promise<T> {
  const respuesta = await fetch(url, { cache: "no-store" });
  const resultado = (await respuesta.json()) as Resultado<T>;
  if (!resultado.ok) throw new Error(resultado.mensaje);
  return resultado.datos;
}

const sinSuscripcion = () => () => {};

// Asistente de reserva en tres pasos. La elección vive en la URL (se puede volver atrás con
// el navegador y compartir el enlace) y se guarda en el navegador si hay que entrar.
// Lo que se puede deducir (día por defecto, hora aún libre, mes visible) se calcula en cada
// render en vez de copiarse a otro estado.
// La dirección (servicio, día y hora) manda: cada visita nueva a /reservar empieza desde
// ella, aunque Next.js guarde la página anterior oculta. Atrás/Adelante sí conservan el paso.
export function AsistenteReserva(props: PropsAsistente) {
  const { bfcacheId } = useRouter();
  return <Asistente key={bfcacheId} {...props} />;
}

function Asistente(props: PropsAsistente) {
  const { servicios, zona, hoy, diasVista, horasCancelacion, conSesion } = props;
  const router = useRouter();

  // Elección guardada en el navegador (vuelta desde el correo de confirmación, que llega sin
  // parámetros). En el servidor no existe: se lee solo en el navegador.
  const guardadaCruda = useSyncExternalStore(sinSuscripcion, eleccionGuardadaCruda, () => null);
  const inicial = useMemo<Eleccion>(() => {
    if (props.inicial.servicio) return props.inicial;
    const guardada = interpretarEleccion(guardadaCruda, props.ahora);
    if (!guardada || !servicios.some((s) => s.id === guardada.servicio)) return props.inicial;
    return { servicio: guardada.servicio, dia: guardada.dia ?? null, hora: guardada.hora ?? null };
  }, [props.inicial, props.ahora, guardadaCruda, servicios]);

  const [propia, setPropia] = useState<Eleccion | null>(null);
  const eleccion = propia ?? inicial;
  const [mesElegido, setMesElegido] = useState<Mes | null>(null);
  const [recarga, setRecarga] = useState(0);
  const [datosDias, setDatosDias] = useState<{ clave: string; lista: Set<Fecha> } | null>(null);
  const [datosHuecos, setDatosHuecos] = useState<{ clave: string; lista: string[] } | null>(null);
  const [aviso, setAviso] = useState<AvisoReserva>(null);
  const [enviando, setEnviando] = useState(false);
  const [buscandoPrimero, setBuscandoPrimero] = useState(false);
  const enviandoRef = useRef(false);
  const alOcultar = useReiniciarAlOcultar();
  const tituloPaso = useRef<HTMLHeadingElement>(null);
  const primerRender = useRef(true);

  const ultimoDia = sumarDias(hoy, diasVista);
  const servicio = servicios.find((s) => s.id === eleccion.servicio) ?? null;

  // Días con huecos (null mientras cargan) y día efectivo: el elegido o el primero libre.
  const claveDias = servicio ? `${servicio.id}|${recarga}` : null;
  const dias = datosDias && datosDias.clave === claveDias ? datosDias.lista : null;
  const dia = eleccion.dia ?? (dias ? ([...dias].sort()[0] ?? null) : null);

  const claveHuecos = servicio && dia ? `${servicio.id}|${dia}|${recarga}` : null;
  const huecos = datosHuecos && datosHuecos.clave === claveHuecos ? datosHuecos.lista : null;

  // Una hora elegida antes (enlace guardado, vuelta tras entrar) puede haberse ocupado.
  const horaPerdida = !!(eleccion.hora && huecos && !huecos.includes(eleccion.hora));
  const hora = horaPerdida ? null : eleccion.hora;
  const paso = pasoDe({ servicio: servicio?.id ?? null, dia, hora });
  const mes = mesElegido ?? mesDe(dia ?? hoy);

  // Cambia la elección y la refleja en la URL (con historial, para el botón «atrás»).
  const elegir = useCallback((nueva: Eleccion, { historial = true } = {}) => {
    setPropia(nueva);
    const url = urlDe(nueva);
    if (historial) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }, []);

  // Botón «atrás» del navegador: la URL manda.
  useEffect(() => {
    const alVolver = () => {
      setPropia(eleccionDeUrl());
      setMesElegido(null);
    };
    window.addEventListener("popstate", alVolver);
    return () => window.removeEventListener("popstate", alVolver);
  }, []);

  // Al cambiar de paso, el foco va al título del paso (teclado y lectores de pantalla).
  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    tituloPaso.current?.focus();
  }, [paso]);

  // Carga de días y horas. Cada respuesta se guarda con su clave: si mientras tanto se ha
  // elegido otra cosa, la respuesta vieja no se muestra.
  useEffect(() => {
    if (!claveDias || !servicio) return;
    let vigente = true;
    pedir<string[]>(`/api/dias?servicio=${servicio.id}&desde=${hoy}&hasta=${ultimoDia}`)
      .then((lista) => vigente && setDatosDias({ clave: claveDias, lista: new Set(lista) }))
      .catch(() => {
        if (!vigente) return;
        setDatosDias({ clave: claveDias, lista: new Set() });
        setAviso({ tipo: "error", texto: "No hemos podido cargar los días. Recarga la página." });
      });
    return () => {
      vigente = false;
    };
  }, [claveDias, servicio, hoy, ultimoDia]);

  useEffect(() => {
    if (!claveHuecos || !servicio || !dia) return;
    let vigente = true;
    pedir<string[]>(`/api/huecos?servicio=${servicio.id}&fecha=${dia}`)
      .then((lista) => vigente && setDatosHuecos({ clave: claveHuecos, lista }))
      .catch(() => {
        if (!vigente) return;
        setDatosHuecos({ clave: claveHuecos, lista: [] });
        setAviso({ tipo: "error", texto: "No hemos podido cargar las horas. Recarga la página." });
      });
    return () => {
      vigente = false;
    };
  }, [claveHuecos, servicio, dia]);

  async function primerHuecoLibre() {
    if (!servicio) return;
    setAviso(null);
    setBuscandoPrimero(true);
    try {
      const disponibles =
        dias ??
        new Set(
          await pedir<string[]>(
            `/api/dias?servicio=${servicio.id}&desde=${hoy}&hasta=${ultimoDia}`,
          ),
        );
      const primero = [...disponibles].sort()[0];
      if (!primero) {
        setAviso({
          tipo: "info",
          texto: "Ahora mismo no quedan horas libres. Llámanos y te buscamos un hueco.",
        });
        return;
      }
      const lista = await pedir<string[]>(`/api/huecos?servicio=${servicio.id}&fecha=${primero}`);
      setDatosHuecos({ clave: `${servicio.id}|${primero}|${recarga}`, lista });
      setMesElegido(null);
      elegir({ servicio: servicio.id, dia: primero, hora: lista[0] ?? null });
    } catch {
      setAviso({
        tipo: "error",
        texto: "No hemos podido buscar el primer hueco. Vuelve a intentarlo.",
      });
    } finally {
      setBuscandoPrimero(false);
    }
  }

  function guardarParaVolver() {
    if (servicio) {
      guardarEleccion({ servicio: servicio.id, dia: dia ?? undefined, hora: hora ?? undefined });
    }
  }

  async function confirmar() {
    if (enviandoRef.current || !servicio || !dia || !hora) return;
    enviandoRef.current = true;
    setEnviando(true);
    setAviso(null);
    const resultado = await reservarCita({ servicioId: servicio.id, inicio: hora });
    if (resultado.ok) {
      borrarEleccion();
      // Si vuelve con Atrás: sin «Confirmando…» y con las horas al día (la suya ya está cogida).
      alOcultar(() => {
        enviandoRef.current = false;
        setEnviando(false);
        setRecarga((n) => n + 1);
      });
      router.push(citaConfirmada(resultado.datos.id));
      return; // el botón sigue «cargando» hasta que cambia la página
    }
    enviandoRef.current = false;
    setEnviando(false);
    if (resultado.codigo === "hueco_ocupado" || resultado.codigo === "demasiado_pronto") {
      // Se conservan servicio y día, y se vuelven a pedir las horas para ofrecer otras.
      setAviso({
        tipo: "error",
        texto: `${resultado.mensaje} Te enseñamos las horas que siguen libres.`,
      });
      elegir({ servicio: servicio.id, dia, hora: null });
      setRecarga((n) => n + 1);
      return;
    }
    if (resultado.codigo === "sin_sesion") {
      guardarParaVolver();
      router.push(conVuelta(RUTAS.entrar, urlDe({ servicio: servicio.id, dia, hora })));
      return;
    }
    const conEnlace =
      resultado.codigo === "perfil_incompleto" || resultado.codigo === "limite_citas";
    setAviso({ tipo: "error", texto: resultado.mensaje, enlace: conEnlace ? "cuenta" : undefined });
  }

  const avisoVisible: AvisoReserva =
    aviso ??
    (horaPerdida
      ? {
          tipo: "info",
          texto: "La hora que habías elegido ya no está libre. Elige otra, por favor.",
        }
      : null);
  const eleccionActual: Eleccion = { servicio: servicio?.id ?? null, dia, hora };

  const titulos: Record<Paso, string> = {
    1: "Elige el servicio",
    2: "Elige día y hora",
    3: "Revisa y confirma",
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
      <div className="grid content-start gap-8">
        <ol
          className="flex flex-wrap gap-x-3.5 gap-y-2 sm:gap-x-6"
          aria-label="Pasos de la reserva"
        >
          {PASOS.map((nombre, i) => {
            const numero = (i + 1) as Paso;
            const actual = numero === paso;
            const hecho = numero < paso;
            return (
              <li
                key={nombre}
                aria-current={actual ? "step" : undefined}
                className={unir(
                  "flex items-center gap-1.5 text-sm font-semibold sm:gap-2 sm:text-base",
                  actual ? "text-tinta" : hecho ? "text-grafito" : "text-gris",
                )}
              >
                <span
                  aria-hidden
                  className={unir(
                    "grid size-6 place-items-center rounded-full text-xs sm:size-7 sm:text-sm",
                    actual ? "bg-grafito text-papel" : hecho ? "bg-humo" : "border border-niebla",
                  )}
                >
                  {numero}
                </span>
                {nombre}
                {hecho ? <span className="sr-only"> (hecho)</span> : null}
              </li>
            );
          })}
        </ol>

        {/* En móvil el resumen va arriba, compacto; en escritorio, en la columna derecha. */}
        {paso > 1 ? (
          <ResumenReserva
            servicio={servicio}
            dia={dia}
            hora={hora}
            zona={zona}
            className="lg:hidden"
          />
        ) : null}

        <section aria-labelledby="titulo-paso" className="grid gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="titulo-paso"
              ref={tituloPaso}
              tabIndex={-1}
              className="text-destacado font-bold text-tinta focus:outline-none"
            >
              {titulos[paso]}
            </h2>
            {paso > 1 ? (
              <button
                type="button"
                onClick={() =>
                  paso === 3
                    ? elegir({ ...eleccionActual, hora: null })
                    : (setMesElegido(null), elegir({ servicio: null, dia: null, hora: null }))
                }
                className="min-h-11 font-semibold underline decoration-1 underline-offset-4 hover:decoration-2"
              >
                {paso === 3 ? "Cambiar día u hora" : "Cambiar servicio"}
              </button>
            ) : null}
          </div>

          {avisoVisible ? (
            <Aviso tipo={avisoVisible.tipo}>
              {avisoVisible.texto}
              {avisoVisible.enlace === "cuenta" ? (
                <>
                  {" "}
                  <Link href={RUTAS.cuenta} prefetch={false} className="font-semibold underline">
                    Ir a mi cuenta
                  </Link>
                </>
              ) : null}
            </Aviso>
          ) : null}

          {paso === 1 ? (
            <ListaServicios
              servicios={servicios}
              onElegir={(id) => {
                setAviso(null);
                setMesElegido(null);
                elegir({ servicio: id, dia: null, hora: null });
              }}
            />
          ) : null}

          {paso === 2 && servicio ? (
            <div className="grid gap-8">
              <div className="flex flex-wrap items-center gap-3">
                <Boton
                  variante="secundario"
                  tamano="compacto"
                  onClick={primerHuecoLibre}
                  cargando={buscandoPrimero}
                  textoCargando="Buscando…"
                >
                  Primer hueco libre
                </Boton>
                <p className="text-gris">o elige el día que te venga mejor.</p>
              </div>
              <div className="grid gap-8 md:grid-cols-2 md:gap-10">
                <CalendarioDias
                  mes={mes}
                  mesMinimo={mesDe(hoy)}
                  mesMaximo={mesDe(ultimoDia)}
                  hoy={hoy}
                  disponibles={dias}
                  elegido={dia}
                  onElegir={(nuevo) => {
                    setAviso(null);
                    elegir({ ...eleccionActual, dia: nuevo, hora: null }, { historial: false });
                  }}
                  onCambiarMes={setMesElegido}
                />
                <div className="grid content-start gap-4" aria-live="polite">
                  <h3 className="text-lg font-bold first-letter:uppercase">
                    {dia ? diaLargo(dia) : "Elige un día"}
                  </h3>
                  {dias && dias.size === 0 ? (
                    <p className="text-gris">
                      No quedan horas libres en las próximas semanas. Llámanos y lo miramos juntos.
                    </p>
                  ) : dia ? (
                    huecos && huecos.length === 0 ? (
                      <p className="text-gris">
                        Este día ya no quedan horas libres. Prueba otro día o pulsa «Primer hueco
                        libre».
                      </p>
                    ) : (
                      <SelectorHora
                        huecos={huecos}
                        zona={zona}
                        elegida={hora}
                        onElegir={(hora) => {
                          setAviso(null);
                          elegir({ ...eleccionActual, hora });
                        }}
                      />
                    )
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {paso === 3 && servicio && dia && hora ? (
            <div className="grid max-w-xl gap-6">
              <div className="grid gap-1 rounded-panel bg-papel p-6">
                <p className="text-2xl font-bold text-tinta first-letter:uppercase">
                  {diaLargo(dia)}, a las {horaEn(hora, zona)}
                </p>
                <p className="text-lg">
                  {servicio.nombre}: {formatearDuracion(servicio.duracionMinutos)},{" "}
                  {formatearPrecio(servicio.precioCentimos)}
                </p>
                <p className="mt-2 text-gris">
                  Se paga en el salón. Puedes cancelar desde tu cuenta hasta {horasCancelacion}{" "}
                  horas antes.
                </p>
              </div>
              {conSesion ? (
                <Boton
                  tamano="grande"
                  onClick={confirmar}
                  cargando={enviando}
                  textoCargando="Reservando…"
                  className="justify-self-start"
                >
                  Confirmar cita
                </Boton>
              ) : (
                <div className="grid gap-4">
                  <p className="text-lg">
                    Para confirmar, entra en tu cuenta. Guardamos tu elección mientras tanto.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <EnlaceBoton
                      href={conVuelta(RUTAS.entrar, urlDe(eleccionActual))}
                      onClick={guardarParaVolver}
                      tamano="grande"
                    >
                      Entrar y confirmar
                    </EnlaceBoton>
                    <EnlaceBoton
                      href={conVuelta(RUTAS.registro, urlDe(eleccionActual))}
                      onClick={guardarParaVolver}
                      variante="secundario"
                      tamano="grande"
                    >
                      Crear cuenta
                    </EnlaceBoton>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>

      <aside className="hidden lg:block">
        <ResumenReserva
          servicio={servicio}
          dia={dia}
          hora={hora}
          zona={zona}
          className="sticky top-24"
        />
      </aside>
    </div>
  );
}

function ListaServicios({
  servicios,
  onElegir,
}: {
  servicios: ServicioPublico[];
  onElegir: (id: number) => void;
}) {
  const categorias = [...new Set(servicios.map((s) => s.categoria))];
  if (!servicios.length) {
    return (
      <p className="text-gris">Ahora mismo no hay servicios para reservar en línea. Llámanos.</p>
    );
  }
  return (
    <div className="grid gap-8">
      {categorias.map((categoria) => (
        <div
          key={categoria}
          role="group"
          aria-labelledby={`cat-${categoria}`}
          className="grid gap-2"
        >
          <h3 id={`cat-${categoria}`} className="border-b-2 border-grafito pb-2 text-lg font-bold">
            {categoria}
          </h3>
          <ul className="grid">
            {servicios
              .filter((s) => s.categoria === categoria)
              .map((s) => (
                <li key={s.id} className="border-b border-humo">
                  <button
                    type="button"
                    onClick={() => onElegir(s.id)}
                    className="grid w-full grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-4 text-left transition-colors duration-(--rapida) hover:bg-espejo focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito sm:px-2"
                  >
                    <span className="font-bold text-tinta">{s.nombre}</span>
                    <span className="text-right font-bold text-tinta tabular-nums">
                      {formatearPrecio(s.precioCentimos)}
                    </span>
                    <span className="text-[0.95rem] text-gris">{s.descripcion}</span>
                    <span className="text-right text-[0.95rem] text-gris tabular-nums">
                      {formatearDuracion(s.duracionMinutos)}
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
