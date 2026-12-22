import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ahoraMs } from "@/compartido/reloj";
import { primerValor, rutaCitasPanel } from "@/compartido/rutas";
import { fecha as esquemaFecha } from "@/compartido/validacion";
import { Aviso } from "@/compartido/ui/aviso";
import { IconoAnterior, IconoSiguiente } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import { listarCitasAdminCon, type CitaAdmin } from "@/funcionalidades/citas/datos";
import { ESTADOS_CITA, type EstadoCita } from "@/funcionalidades/citas/logica/esquemas";
import {
  diaLargo,
  diaSemanaCorto,
  hoyEn,
  horaEn,
  sumarDias,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";
import { reglasReserva } from "@/funcionalidades/horario/publico";
import { exigirPanel } from "@/funcionalidades/panel/acceso";
import {
  agruparPorDia,
  diasDeSemana,
  rangoDia,
  rangoDias,
  rangoSemana,
} from "@/funcionalidades/panel/logica/periodos";
import { cuantas } from "@/funcionalidades/panel/logica/textos";
import { ESTADO_PANEL, EtiquetaEstado } from "@/funcionalidades/panel/ui/estado-cita";
import { FiltrosCitas } from "@/funcionalidades/panel/ui/filtros-citas";
import { TarjetaCita } from "@/funcionalidades/panel/ui/tarjeta-cita";
import { EsqueletoLista, TituloPanel, Vacio } from "@/funcionalidades/panel/ui/titulo-panel";

export const metadata: Metadata = { title: "Citas" };

type Vista = "dia" | "semana" | "lista";
const VISTAS: { vista: Vista; nombre: string }[] = [
  { vista: "dia", nombre: "Día" },
  { vista: "semana", nombre: "Semana" },
  { vista: "lista", nombre: "Lista" },
];

export default function PaginaCitas({ searchParams }: PageProps<"/admin/citas">) {
  return (
    <>
      <TituloPanel titulo="Citas" />
      <Suspense fallback={<EsqueletoLista />}>
        <Citas parametros={searchParams} />
      </Suspense>
    </>
  );
}

const fechaValida = (valor: string | undefined) => {
  const r = esquemaFecha.safeParse(valor);
  return r.success ? r.data : null;
};

async function Citas({ parametros }: { parametros: PageProps<"/admin/citas">["searchParams"] }) {
  const db = await exigirPanel();
  const [p, reglas, ahora] = await Promise.all([parametros, reglasReserva(), ahoraMs()]);
  const zona = reglas.zonaHoraria;
  const hoy = hoyEn(zona, new Date(ahora));
  const vista =
    (["dia", "semana", "lista"] as const).find((v) => v === primerValor(p.vista)) ?? "dia";
  const dia = fechaValida(primerValor(p.fecha)) ?? hoy;

  return (
    <div className="grid gap-6">
      <nav
        aria-label="Vista"
        className="flex rounded-control border border-niebla bg-papel p-1 sm:justify-self-start"
      >
        {VISTAS.map((v) => (
          <Link
            key={v.vista}
            href={rutaCitasPanel({ vista: v.vista, fecha: v.vista === "lista" ? undefined : dia })}
            aria-current={v.vista === vista ? "page" : undefined}
            className={unir(
              "flex min-h-11 flex-1 items-center justify-center rounded-[3px] px-5 font-semibold sm:flex-none",
              "focus-visible:outline-3 focus-visible:outline-grafito",
              v.vista === vista ? "bg-grafito text-papel" : "text-grafito hover:bg-humo",
            )}
          >
            {v.nombre}
          </Link>
        ))}
      </nav>
      {vista === "dia" ? (
        <VistaDia db={db} dia={dia} hoy={hoy} zona={zona} ahora={ahora} />
      ) : vista === "semana" ? (
        <VistaSemana db={db} dia={dia} hoy={hoy} zona={zona} />
      ) : (
        <VistaLista db={db} p={p} hoy={hoy} zona={zona} ahora={ahora} />
      )}
    </div>
  );
}

type Db = Awaited<ReturnType<typeof exigirPanel>>;

function Navegacion({
  anterior,
  siguiente,
  hoy,
  children,
}: {
  anterior: ReturnType<typeof rutaCitasPanel>;
  siguiente: ReturnType<typeof rutaCitasPanel>;
  hoy?: ReturnType<typeof rutaCitasPanel>;
  children: React.ReactNode;
}) {
  const flecha =
    "grid size-11 shrink-0 place-items-center rounded-control border border-niebla bg-papel hover:border-grafito focus-visible:outline-3 focus-visible:outline-grafito";
  return (
    <div className="flex items-center gap-2">
      <Link href={anterior} className={flecha}>
        <IconoAnterior />
        <span className="sr-only">Anterior</span>
      </Link>
      <h2 className="min-w-0 flex-1 text-center text-lg font-bold text-tinta first-letter:uppercase sm:flex-none sm:px-3 sm:text-xl">
        {children}
      </h2>
      <Link href={siguiente} className={flecha}>
        <IconoSiguiente />
        <span className="sr-only">Siguiente</span>
      </Link>
      {hoy ? (
        <Link
          href={hoy}
          className="ml-1 inline-flex min-h-11 items-center rounded-control px-3 font-semibold underline decoration-1 underline-offset-4"
        >
          Hoy
        </Link>
      ) : null}
    </div>
  );
}

async function VistaDia({
  db,
  dia,
  hoy,
  zona,
  ahora,
}: {
  db: Db;
  dia: Fecha;
  hoy: Fecha;
  zona: string;
  ahora: number;
}) {
  const citas = await listarCitasAdminCon(db, rangoDia(dia, zona));
  const ir = (f: Fecha) => rutaCitasPanel({ vista: "dia", fecha: f });
  return (
    <section className="grid gap-4" aria-label="Citas del día">
      <Navegacion
        anterior={ir(sumarDias(dia, -1))}
        siguiente={ir(sumarDias(dia, 1))}
        hoy={dia === hoy ? undefined : ir(hoy)}
      >
        {dia === hoy ? `Hoy, ${diaLargo(dia)}` : diaLargo(dia)}
      </Navegacion>
      {!citas.ok ? (
        <Aviso tipo="error">{citas.mensaje}</Aviso>
      ) : citas.datos.length ? (
        <>
          <p className="text-gris">{resumen(citas.datos)}</p>
          <ul className="grid gap-3">
            {citas.datos.map((cita) => (
              <li key={cita.id}>
                <TarjetaCita cita={cita} zona={zona} ahora={ahora} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Vacio>No hay citas este día.</Vacio>
      )}
    </section>
  );
}

function resumen(citas: CitaAdmin[]) {
  const activas = citas.filter((c) => c.estado === "pendiente" || c.estado === "confirmada").length;
  const pendientes = citas.filter((c) => c.estado === "pendiente").length;
  return [
    cuantas(activas, "cita activa", "citas activas"),
    pendientes ? `${pendientes} por confirmar` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

async function VistaSemana({
  db,
  dia,
  hoy,
  zona,
}: {
  db: Db;
  dia: Fecha;
  hoy: Fecha;
  zona: string;
}) {
  const dias = diasDeSemana(dia);
  const citas = await listarCitasAdminCon(db, rangoSemana(dia, zona));
  const ir = (f: Fecha) => rutaCitasPanel({ vista: "semana", fecha: f });
  const grupos = citas.ok ? agruparPorDia(citas.datos, zona) : new Map<Fecha, CitaAdmin[]>();
  const primero = dias[0]!;
  const ultimo = dias[6]!;
  return (
    <section className="grid gap-4" aria-label="Citas de la semana">
      <Navegacion
        anterior={ir(sumarDias(primero, -7))}
        siguiente={ir(sumarDias(primero, 7))}
        hoy={dias.includes(hoy) ? undefined : ir(hoy)}
      >
        Semana del {Number(primero.slice(8))} al {diaLargo(ultimo).replace(/^[^,]+, /, "")}
      </Navegacion>
      {!citas.ok ? <Aviso tipo="error">{citas.mensaje}</Aviso> : null}
      <ol className="grid gap-3 lg:grid-cols-7 lg:gap-2">
        {dias.map((d) => {
          const lista = (grupos.get(d) ?? []).filter((c) => c.estado !== "cancelada");
          return (
            <li
              key={d}
              className={unir(
                "grid content-start gap-2 rounded-panel border p-3",
                d === hoy ? "border-grafito bg-papel" : "border-niebla bg-papel/60",
              )}
            >
              <Link
                href={rutaCitasPanel({ vista: "dia", fecha: d })}
                className="flex items-baseline justify-between gap-2 rounded-control font-bold text-tinta underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-grafito"
              >
                <span className="first-letter:uppercase">
                  {diaSemanaCorto(d)} {Number(d.slice(8))}
                </span>
                <span className="text-sm font-semibold text-gris">{lista.length || ""}</span>
              </Link>
              {lista.length ? (
                <ul className="grid gap-1.5">
                  {lista.map((cita) => (
                    <li
                      key={cita.id}
                      className="grid gap-0.5 rounded-control bg-espejo px-2 py-1.5 text-sm"
                    >
                      <span className="flex items-center gap-2 font-bold text-tinta tabular-nums">
                        {horaEn(cita.inicio, zona)}
                        <span
                          aria-hidden
                          className={unir("size-2 rounded-full", ESTADO_PANEL[cita.estado].punto)}
                        />
                        <span className="sr-only">{ESTADO_PANEL[cita.estado].texto}</span>
                      </span>
                      <span className="truncate text-grafito">{cita.cliente.nombre}</span>
                      <span className="truncate text-gris">{cita.servicioNombre}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gris">Sin citas</p>
              )}
            </li>
          );
        })}
      </ol>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gris">
        {(["pendiente", "confirmada", "completada", "no_presentada"] as EstadoCita[]).map((e) => (
          <EtiquetaEstado key={e} estado={e} />
        ))}
        <span>Toca un día para confirmar o cancelar.</span>
      </p>
    </section>
  );
}

async function VistaLista({
  db,
  p,
  hoy,
  zona,
  ahora,
}: {
  db: Db;
  p: Record<string, string | string[] | undefined>;
  hoy: Fecha;
  zona: string;
  ahora: number;
}) {
  const desde = fechaValida(primerValor(p.desde)) ?? hoy;
  const hasta = fechaValida(primerValor(p.hasta)) ?? sumarDias(desde, 30);
  const estado = ESTADOS_CITA.find((e) => e === primerValor(p.estado));
  const busqueda = primerValor(p.q)?.trim() || undefined;
  const dias = Math.round((Date.parse(hasta) - Date.parse(desde)) / 86_400_000) + 1;
  const rango = rangoDias(desde, Math.max(dias, 1), zona);
  const citas = dias < 1 ? null : await listarCitasAdminCon(db, { ...rango, estado, busqueda });
  const grupos = citas?.ok ? agruparPorDia(citas.datos, zona) : null;

  return (
    <section className="grid gap-5" aria-label="Lista de citas">
      <FiltrosCitas desde={desde} hasta={hasta} estado={estado ?? ""} busqueda={busqueda ?? ""} />
      {citas === null ? (
        <Aviso tipo="error">La fecha «hasta» debe ser igual o posterior a «desde».</Aviso>
      ) : !citas.ok ? (
        <Aviso tipo="error">{citas.campos?.hasta?.[0] ?? citas.mensaje}</Aviso>
      ) : citas.datos.length ? (
        <>
          <p className="text-gris" role="status">
            {cuantas(citas.datos.length, "cita encontrada", "citas encontradas")}
          </p>
          {[...grupos!].map(([d, lista]) => (
            <div key={d} className="grid gap-2">
              <h2 className="text-lg font-bold text-tinta first-letter:uppercase">
                {d === hoy ? `Hoy, ${diaLargo(d)}` : diaLargo(d)}
              </h2>
              <ul className="grid gap-3">
                {lista.map((cita) => (
                  <li key={cita.id}>
                    <TarjetaCita cita={cita} zona={zona} ahora={ahora} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      ) : (
        <Vacio>Ninguna cita con estos filtros.</Vacio>
      )}
    </section>
  );
}
