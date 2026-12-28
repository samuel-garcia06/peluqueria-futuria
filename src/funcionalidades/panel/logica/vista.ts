import type { Route } from "next";
import { primerValor, RUTAS } from "@/compartido/rutas";
import { fecha as esquemaFecha, idUuid } from "@/compartido/validacion";
import { ESTADOS_CITA, type EstadoCita } from "@/funcionalidades/citas/logica/esquemas";
import { deReloj } from "./apuntar";
import {
  diaLargo,
  diaYMes,
  lunesDe,
  mesDe,
  nombreMes,
  sumarDias,
  sumarMeses,
  ultimoDiaDelMes,
  type Fecha,
} from "@/funcionalidades/citas/logica/fechas";

// Lo que se está viendo en el calendario vive en la dirección: así funcionan Atrás, recargar
// y guardar la página. Lo que no vale (escrito a mano, enlaces viejos) se ignora.

export const VISTAS = ["dia", "semana", "mes"] as const;
export type Vista = (typeof VISTAS)[number];
export const NOMBRE_VISTA: Record<Vista, string> = { dia: "Día", semana: "Semana", mes: "Mes" };

export type Consulta = {
  vista: Vista;
  fecha: Fecha;
  estado?: EstadoCita;
  /** Enseñar también las canceladas. */
  canceladas: boolean;
  busqueda?: string;
  /** Cuántos trimestres hacia atrás alcanza la búsqueda. */
  atras: number;
  cita?: string;
  /** Está abierto el formulario de apuntar una cita, en ese día y, si se sabe, a esa hora. */
  apuntar: boolean;
  hora?: string;
};

type Parametros = Record<string, string | string[] | undefined>;
export const MAX_ATRAS = 8;

export function leerConsulta(p: Parametros, hoy: Fecha): Consulta {
  const f = esquemaFecha.safeParse(primerValor(p.fecha));
  const valida = f.success && f.data >= "2020-01-01" && f.data < "2100-01-01";
  const cita = idUuid.safeParse(primerValor(p.cita));
  const atras = Math.trunc(Number(primerValor(p.atras)));
  return {
    vista: VISTAS.find((v) => v === primerValor(p.vista)) ?? "semana",
    fecha: valida ? f.data : hoy,
    estado: ESTADOS_CITA.find((e) => e === primerValor(p.estado)),
    canceladas: primerValor(p.canceladas) === "1",
    busqueda: primerValor(p.q)?.trim().slice(0, 60) || undefined,
    atras: atras >= 1 && atras <= MAX_ATRAS ? atras : 1,
    cita: cita.success ? cita.data : undefined,
    // En el mes no hay horas donde enseñar lo que se apunta.
    apuntar: !cita.success && primerValor(p.apuntar) === "1" && primerValor(p.vista) !== "mes",
    hora: deReloj(primerValor(p.hora)) === null ? undefined : primerValor(p.hora),
  };
}

/** Dirección del calendario; lo que vale lo de siempre no se escribe. */
export function rutaPanel(c: Partial<Consulta>): Route {
  const p = new URLSearchParams();
  if (c.vista) p.set("vista", c.vista);
  if (c.fecha) p.set("fecha", c.fecha);
  if (c.estado) p.set("estado", c.estado);
  if (c.canceladas) p.set("canceladas", "1");
  if (c.busqueda) p.set("q", c.busqueda);
  if (c.atras && c.atras > 1) p.set("atras", String(c.atras));
  if (c.cita) p.set("cita", c.cita);
  else if (c.apuntar) {
    p.set("apuntar", "1");
    if (c.hora) p.set("hora", c.hora);
  }
  const consulta = p.toString();
  return `${RUTAS.panel}${consulta ? `?${consulta}` : ""}` as Route;
}

/** Enlaces guardados de la pantalla «Citas» anterior (vista=dia|semana|lista). */
export function rutaDesdeCitas(p: Parametros, hoy: Fecha): Route {
  const c = leerConsulta(p, hoy);
  const lista = primerValor(p.vista) === "lista";
  const desde = lista ? leerConsulta({ fecha: p.desde }, hoy).fecha : c.fecha;
  return rutaPanel({
    vista: lista ? "semana" : (VISTAS.find((v) => v === primerValor(p.vista)) ?? "dia"),
    fecha: desde,
    estado: c.estado,
    busqueda: c.busqueda,
  });
}

/** Días que se dibujan: primero y cuántos. */
export function diasDeVista({ vista, fecha }: Pick<Consulta, "vista" | "fecha">) {
  if (vista === "dia") return { primero: fecha, cuantos: 1 };
  if (vista === "semana") return { primero: lunesDe(fecha), cuantos: 7 };
  const mes = mesDe(fecha);
  return { primero: `${mes}-01`, cuantos: Number(ultimoDiaDelMes(mes).slice(8)) };
}

/** Misma vista, un periodo antes (−1) o después (+1). */
export function moverFecha({ vista, fecha }: Pick<Consulta, "vista" | "fecha">, pasos: number) {
  if (vista === "dia") return sumarDias(fecha, pasos);
  if (vista === "semana") return sumarDias(lunesDe(fecha), 7 * pasos);
  return `${sumarMeses(mesDe(fecha), pasos)}-01`;
}

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);
const anio = (fecha: Fecha) => fecha.slice(0, 4);

/**
 * «Martes, 29 de diciembre», «11 a 17 de enero», «28 de diciembre a 3 de enero» o «Enero de
 * 2027». El año solo se dice cuando no es el que se da por hecho.
 */
export function tituloDe({ vista, fecha }: Pick<Consulta, "vista" | "fecha">, hoy: Fecha) {
  if (vista === "mes") return mayuscula(nombreMes(mesDe(fecha)));
  if (vista === "dia") {
    return mayuscula(diaLargo(fecha)) + (anio(fecha) === anio(hoy) ? "" : ` de ${anio(fecha)}`);
  }
  const lunes = lunesDe(fecha);
  const domingo = sumarDias(lunes, 6);
  const inicio = mesDe(lunes) === mesDe(domingo) ? String(Number(lunes.slice(8))) : diaYMes(lunes);
  const cola = anio(lunes) === anio(hoy) ? "" : ` de ${anio(domingo)}`;
  return `${inicio} a ${diaYMes(domingo)}${cola}`;
}

/** «ahora», «en 10 minutos», «en 1 h 20 min». Pensado para citas de hoy. */
export function dentroDe(inicio: string, ahora: number) {
  const minutos = Math.ceil((Date.parse(inicio) - ahora) / 60_000);
  if (minutos <= 0) return "ahora";
  if (minutos < 60) return minutos === 1 ? "en 1 minuto" : `en ${minutos} minutos`;
  const resto = minutos % 60;
  return `en ${Math.floor(minutos / 60)} h${resto ? ` ${resto} min` : ""}`;
}
