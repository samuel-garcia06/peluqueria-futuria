"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Resultado } from "@/compartido/resultado";
import { useReiniciarAlOcultar } from "@/compartido/navegacion";
import { RUTAS, citaConfirmada, conVuelta } from "@/compartido/rutas";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton, EnlaceBoton } from "@/compartido/ui/boton";
import { correrTelon } from "@/compartido/ui/telon";
import type { ServicioPublico } from "@/funcionalidades/servicios/datos";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { reservarCita } from "../acciones";
import { diaLargo, sumarDias, type Fecha } from "../logica/fechas";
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

const TITULOS: Record<Paso, { pregunta: string; paso: string }> = {
  1: { pregunta: "¿Qué te hacemos?", paso: "Elige el servicio" },
  2: { pregunta: "¿Cuándo te viene bien?", paso: "Elige día y hora" },
  3: { pregunta: "¿Lo dejamos así?", paso: "Revisa y confirma" },
};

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

// Asistente de reserva en tres pasos; el último no cambia de pantalla: al elegir la hora, el
// resumen ofrece confirmar y todavía se puede tocar otro día u otra hora. La elección vive en la URL (se puede volver atrás con
// el navegador y compartir el enlace) y se guarda en el navegador si hay que entrar.
// Lo que se puede deducir (día por defecto, hora aún libre) se calcula en cada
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

  // Cambia la elección y la refleja en la URL (con historial, para el botón «atrás»).
  const elegir = useCallback((nueva: Eleccion, { historial = true } = {}) => {
    setPropia(nueva);
    const url = urlDe(nueva);
    if (historial) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }, []);

  // Botón «atrás» del navegador: la URL manda.
  useEffect(() => {
    const alVolver = () => setPropia(eleccionDeUrl());
    window.addEventListener("popstate", alVolver);
    return () => window.removeEventListener("popstate", alVolver);
  }, []);

  // Al cambiar de paso, el foco va al título del paso (teclado y lectores de pantalla).
  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    // Al llegar al último paso no se mueve la página: el botón ya está a la vista.
    tituloPaso.current?.focus({ preventScroll: paso === 3 });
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
      correrTelon();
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

  const { pregunta, paso: tituloDelPaso } = TITULOS[paso];

  return (
    <div className="reserva">
      <div className="reserva-principal">
        <h1 className="reserva-titulo titular">{pregunta}</h1>

        <section aria-labelledby="titulo-paso" className="grid gap-7">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <h2
              id="titulo-paso"
              ref={tituloPaso}
              tabIndex={-1}
              className="text-destacado font-semibold text-gris focus:outline-none"
            >
              {tituloDelPaso}
            </h2>
            {paso > 1 ? (
              <button
                type="button"
                onClick={() => elegir({ servicio: null, dia: null, hora: null })}
                className="min-h-11 font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito"
              >
                Cambiar servicio
              </button>
            ) : null}
            {paso > 1 ? (
              <Boton
                variante="secundario"
                onClick={primerHuecoLibre}
                cargando={buscandoPrimero}
                textoCargando="Buscando…"
                className="sm:ml-auto"
              >
                Primer hueco libre
              </Boton>
            ) : null}
          </div>

          {/* En el último paso el aviso sale junto al botón de confirmar. */}
          {paso < 3 ? <AvisoReserva aviso={avisoVisible} /> : null}

          {paso === 1 ? (
            <ListaServicios
              servicios={servicios}
              onElegir={(id) => {
                setAviso(null);
                elegir({ servicio: id, dia: null, hora: null });
              }}
            />
          ) : null}

          {paso > 1 && servicio ? (
            <div className="grid gap-[clamp(2rem,3.5vw,3.25rem)]">
              <CalendarioDias
                hoy={hoy}
                ultimoDia={ultimoDia}
                disponibles={dias}
                elegido={dia}
                onElegir={(nuevo) => {
                  setAviso(null);
                  elegir({ ...eleccionActual, dia: nuevo, hora: null }, { historial: false });
                }}
              />
              <div className="zona-horas" aria-live="polite">
                <h3 className="text-destacado font-bold text-tinta first-letter:uppercase">
                  {dia ? diaLargo(dia) : "Elige un día"}
                </h3>
                {dias && dias.size === 0 ? (
                  avisoVisible?.tipo === "error" ? null : (
                    <p className="text-lg text-gris">
                      No quedan horas libres en las próximas semanas. Llámanos y lo miramos juntos.
                    </p>
                  )
                ) : dia ? (
                  huecos && huecos.length === 0 ? (
                    <p className="text-lg text-gris">
                      Este día ya no quedan horas libres. Prueba otro día o pulsa «Primer hueco
                      libre».
                    </p>
                  ) : (
                    <SelectorHora
                      huecos={huecos}
                      zona={zona}
                      elegida={hora}
                      onElegir={(nueva) => {
                        setAviso(null);
                        elegir({ ...eleccionActual, hora: nueva }, { historial: hora === null });
                      }}
                    />
                  )
                ) : null}
              </div>
              <p className="text-pretty text-gris">
                Se paga en el salón. Puedes cancelar desde tu cuenta hasta {horasCancelacion} horas
                antes.
              </p>
            </div>
          ) : null}
        </section>
      </div>

      <ResumenReserva servicio={servicio} dia={dia} hora={hora} zona={zona}>
        {paso === 3 ? (
          <div className="resumen-acciones">
            <AvisoReserva aviso={avisoVisible} />
            {conSesion ? (
              <Boton
                tamano="grande"
                onClick={confirmar}
                cargando={enviando}
                textoCargando="Reservando…"
                className="focus-visible:outline-papel"
              >
                Confirmar cita
              </Boton>
            ) : (
              <>
                <EnlaceBoton
                  href={conVuelta(RUTAS.entrar, urlDe(eleccionActual))}
                  onClick={guardarParaVolver}
                  tamano="grande"
                  className="focus-visible:outline-papel"
                >
                  Entrar y confirmar
                </EnlaceBoton>
                <EnlaceBoton
                  href={conVuelta(RUTAS.registro, urlDe(eleccionActual))}
                  onClick={guardarParaVolver}
                  variante="claro"
                  tamano="grande"
                >
                  Crear cuenta
                </EnlaceBoton>
              </>
            )}
          </div>
        ) : null}
      </ResumenReserva>
    </div>
  );
}

function AvisoReserva({ aviso }: { aviso: AvisoReserva }) {
  if (!aviso) return null;
  return (
    <Aviso tipo={aviso.tipo}>
      {aviso.texto}
      {aviso.enlace === "cuenta" ? (
        <>
          {" "}
          <Link href={RUTAS.cuenta} prefetch={false} className="font-semibold underline">
            Ir a mi cuenta
          </Link>
        </>
      ) : null}
    </Aviso>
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
    <div className="grid gap-12">
      {categorias.map((categoria) => (
        <div
          key={categoria}
          role="group"
          aria-labelledby={`cat-${categoria}`}
          className="grid gap-2"
        >
          <h3
            id={`cat-${categoria}`}
            className="titular text-[2rem] leading-tight text-tinta sm:text-[2.5rem]"
          >
            {categoria}
          </h3>
          <ul className="grid">
            {servicios
              .filter((s) => s.categoria === categoria)
              .map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onElegir(s.id)}
                    className="carta-fila w-full text-left"
                  >
                    <span className="carta-nombre">{s.nombre}</span>
                    <span className="carta-precio titular">
                      {formatearPrecio(s.precioCentimos)}
                    </span>
                    <span className="carta-detalle">{s.descripcion}</span>
                    <span className="carta-duracion">{formatearDuracion(s.duracionMinutos)}</span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
