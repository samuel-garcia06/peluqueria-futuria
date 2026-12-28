import { describe, expect, it } from "vitest";
import { hoyEn, sumarDias } from "@/funcionalidades/citas/logica/fechas";
import { reservarCitaCon } from "@/funcionalidades/citas/datos";
import { buscarCitas, citasEntre, citasPorDelante } from "@/funcionalidades/panel/datos";
import { leerConsulta } from "@/funcionalidades/panel/logica/vista";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";
import { diaConHuecos, servicioCorto } from "../soporte/utilidades";

const ZONA = "Europe/Madrid";

// Lecturas del calendario del panel: solo la administradora, aunque se llamen directamente.
describe("servidor: calendario del panel", () => {
  const u = prepararUsuarios();
  const visitante = crearVisitante();
  const hoy = hoyEn(ZONA);
  const consulta = leerConsulta({ q: "Cliente A" }, hoy);

  it("un visitante y un cliente no reciben ninguna cita", async () => {
    for (const [db, codigo] of [
      [visitante, "sin_sesion"],
      [u.a.db, "sin_permiso"],
    ] as const) {
      expect(await citasEntre(db, hoy, 31, ZONA)).toMatchObject({ ok: false, codigo });
      expect(await citasPorDelante(db, Date.now())).toMatchObject({ ok: false, codigo });
      expect(await buscarCitas(db, consulta, hoy, ZONA)).toMatchObject({ ok: false, codigo });
    }
  });

  it("la administradora ve la cita en su día, por confirmar y al buscarla, una sola vez", async () => {
    const servicio = await servicioCorto(visitante);
    const { fecha, huecos } = await diaConHuecos(visitante, servicio.id, 1);
    const cita = await reservarCitaCon(u.a.db, { servicioId: servicio.id, inicio: huecos[0]! });
    if (!cita.ok) throw new Error(cita.codigo);
    const veces = (lista: { id: string }[]) => lista.filter((c) => c.id === cita.datos.id).length;

    const dia = await citasEntre(u.admin.db, fecha, 1, ZONA);
    expect(dia.ok && veces(dia.datos)).toBe(1);
    const mes = await citasEntre(u.admin.db, sumarDias(fecha, -15), 31, ZONA);
    expect(mes.ok && veces(mes.datos)).toBe(1);
    const otro = await citasEntre(u.admin.db, sumarDias(fecha, 1), 1, ZONA);
    expect(otro.ok && veces(otro.datos)).toBe(0);
    const delante = await citasPorDelante(u.admin.db, Date.now());
    expect(delante.ok && veces(delante.datos.pendientes)).toBe(1);
    expect(delante.ok && veces(delante.datos.confirmadas)).toBe(0);
    const busqueda = await buscarCitas(u.admin.db, { ...consulta, atras: 2 }, hoy, ZONA);
    expect(busqueda.ok && veces(busqueda.datos)).toBe(1);
  });
});
