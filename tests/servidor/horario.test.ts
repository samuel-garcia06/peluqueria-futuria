import { describe, expect, it } from "vitest";
import { reservarCitaCon } from "@/funcionalidades/citas/datos";
import {
  actualizarFranjaCon,
  citasActivasEnPeriodoCon,
  crearCierreCon,
  crearFranjaCon,
  eliminarCierreCon,
  eliminarFranjaCon,
  listarCierresAdminCon,
  listarCierresCon,
  listarHorarioCon,
  obtenerReglasCon,
} from "@/funcionalidades/horario/datos";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";
import { diaConHuecos, servicioCorto, sumarMinutos } from "../soporte/utilidades";

describe("servidor: horario y cierres", () => {
  const u = prepararUsuarios();
  const visitante = crearVisitante();

  it("lecturas públicas: horario, cierres (sin motivo) y reglas", async () => {
    const horario = await listarHorarioCon(visitante);
    expect(horario.ok && horario.datos[0]).toMatchObject({
      apertura: expect.stringMatching(/^\d\d:\d\d$/),
    });
    const cierres = await listarCierresCon(visitante);
    expect(cierres.ok).toBe(true);
    const reglas = await obtenerReglasCon(visitante);
    expect(reglas).toMatchObject({
      ok: true,
      datos: { zonaHoraria: "Europe/Madrid", maxCitasActivas: 3 },
    });
  });

  it("sábado y domingo no hay horario: la peluquería abre de lunes a viernes", async () => {
    const horario = await listarHorarioCon(visitante);
    const dias = new Set(horario.ok ? horario.datos.map((f) => f.diaSemana) : []);
    expect([...dias].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("los festivos nacionales de 2027 (BOE) están cerrados todo el día, en hora de Madrid", async () => {
    const cierres = await listarCierresCon(visitante);
    const lista = cierres.ok ? cierres.datos : [];
    const ms = (iso: string) => new Date(iso).getTime();
    // Horario de verano (UTC+2) en marzo tras el cambio, mayo y octubre; invierno (UTC+1) el resto.
    const festivos = [
      ["01-01", "+01:00"],
      ["01-06", "+01:00"],
      ["03-26", "+01:00"],
      ["05-01", "+02:00"],
      ["10-12", "+02:00"],
      ["11-01", "+01:00"],
      ["12-06", "+01:00"],
      ["12-08", "+01:00"],
      ["12-25", "+01:00"],
    ] as const;
    for (const [dia, zona] of festivos) {
      const desde = ms(`2027-${dia}T00:00:00${zona}`);
      const hasta = ms(`2027-${dia}T23:59:59${zona}`);
      const cerrado = lista.some((c) => ms(c.inicio) <= desde && ms(c.fin) > hasta);
      expect(cerrado, `festivo 2027-${dia}`).toBe(true);
    }
  });

  it("franjas: crear, editar y borrar (válido), en lunes de 7:00 a 8:00", async () => {
    // Lunes a las 7: antes de abrir, así no pisa ninguna franja real.
    const creada = await crearFranjaCon(u.admin.db, {
      diaSemana: 1,
      apertura: "07:00",
      cierre: "08:00",
    });
    expect(creada).toMatchObject({ ok: true, datos: { diaSemana: 1, apertura: "07:00" } });
    const id = creada.ok ? creada.datos.id : 0;
    try {
      const editada = await actualizarFranjaCon(u.admin.db, {
        id,
        diaSemana: 1,
        apertura: "07:00",
        cierre: "07:30",
      });
      expect(editada).toMatchObject({ ok: true, datos: { cierre: "07:30" } });
    } finally {
      expect(await eliminarFranjaCon(u.admin.db, { id })).toEqual({ ok: true, datos: null });
    }
    expect(await eliminarFranjaCon(u.admin.db, { id })).toMatchObject({ codigo: "no_encontrado" });
  });

  it("franjas: solapada, inválida, sin sesión y sin permiso", async () => {
    const horario = await listarHorarioCon(visitante);
    const real = horario.ok ? horario.datos[0]! : null;
    const solapada = await crearFranjaCon(u.admin.db, {
      diaSemana: real!.diaSemana,
      apertura: real!.apertura,
      cierre: real!.cierre,
    });
    expect(solapada).toMatchObject({ ok: false, codigo: "franja_solapada" });
    const franja = { diaSemana: 1, apertura: "07:00", cierre: "08:00" };
    expect(await crearFranjaCon(u.admin.db, { ...franja, cierre: "06:00" })).toMatchObject({
      codigo: "datos_no_validos",
    });
    expect(await crearFranjaCon(visitante, franja)).toMatchObject({ codigo: "sin_sesion" });
    expect(await crearFranjaCon(u.a.db, franja)).toMatchObject({ codigo: "sin_permiso" });
    expect(await actualizarFranjaCon(u.a.db, { ...franja, id: real!.id })).toMatchObject({
      codigo: "sin_permiso",
    });
    expect(await eliminarFranjaCon(u.a.db, { id: real!.id })).toMatchObject({
      codigo: "sin_permiso",
    });
  });

  it("cierre: crear avisa de las citas afectadas sin cancelarlas, y se borra", async () => {
    const servicio = await servicioCorto(visitante);
    const { huecos } = await diaConHuecos(visitante, servicio.id, 1);
    const reserva = await reservarCitaCon(u.a.db, { servicioId: servicio.id, inicio: huecos[0] });
    expect(reserva.ok).toBe(true);

    const r = await crearCierreCon(u.admin.db, {
      inicio: huecos[0],
      fin: sumarMinutos(huecos[0]!, 60),
      motivo: "[prueba] formación",
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    try {
      const afectada = r.datos.citasAfectadas.find(
        (c) => c.id === (reserva.ok ? reserva.datos.id : ""),
      );
      expect(afectada).toMatchObject({
        estado: "pendiente",
        cliente: { nombre: "Cliente A Prueba" },
      });
      const lista = await listarCierresAdminCon(u.admin.db);
      expect(lista.ok && lista.datos.find((c) => c.id === r.datos.cierre.id)?.motivo).toBe(
        "[prueba] formación",
      );
    } finally {
      expect(await eliminarCierreCon(u.admin.db, { id: r.datos.cierre.id })).toEqual({
        ok: true,
        datos: null,
      });
    }
  });

  it("citas en un periodo: la administradora ve las activas, con clienta y teléfono", async () => {
    const servicio = await servicioCorto(visitante);
    const { huecos } = await diaConHuecos(visitante, servicio.id, 1);
    const reserva = await reservarCitaCon(u.a.db, { servicioId: servicio.id, inicio: huecos[0] });
    expect(reserva.ok).toBe(true);
    const periodo = { inicio: huecos[0]!, fin: sumarMinutos(huecos[0]!, 15) };
    const r = await citasActivasEnPeriodoCon(u.admin.db, periodo);
    expect(r.ok).toBe(true);
    if (!r.ok || !reserva.ok) return;
    expect(r.datos.find((c) => c.id === reserva.datos.id)).toMatchObject({
      estado: "pendiente",
      cliente: { nombre: "Cliente A Prueba", telefono: expect.stringMatching(/^\+?\d{9,15}$/) },
    });
  });

  it("citas en un periodo: inválido, sin sesión y sin permiso", async () => {
    const inicio = new Date(Date.now() + 100 * 86_400_000).toISOString();
    const periodo = { inicio, fin: sumarMinutos(inicio, 60) };
    expect(await citasActivasEnPeriodoCon(u.admin.db, { inicio, fin: inicio })).toMatchObject({
      codigo: "datos_no_validos",
    });
    expect(await citasActivasEnPeriodoCon(visitante, periodo)).toMatchObject({
      codigo: "sin_sesion",
    });
    expect(await citasActivasEnPeriodoCon(u.a.db, periodo)).toMatchObject({
      codigo: "sin_permiso",
    });
  });

  it("cierre: inválido, sin sesión y sin permiso", async () => {
    const inicio = new Date(Date.now() + 100 * 86_400_000).toISOString();
    const cierre = { inicio, fin: sumarMinutos(inicio, 60) };
    expect(await crearCierreCon(u.admin.db, { inicio, fin: inicio })).toMatchObject({
      codigo: "datos_no_validos",
    });
    expect(await crearCierreCon(visitante, cierre)).toMatchObject({ codigo: "sin_sesion" });
    expect(await crearCierreCon(u.a.db, cierre)).toMatchObject({ codigo: "sin_permiso" });
    expect(await listarCierresAdminCon(u.a.db)).toMatchObject({ codigo: "sin_permiso" });
    expect(await eliminarCierreCon(u.a.db, { id: 1 })).toMatchObject({ codigo: "sin_permiso" });
  });
});
