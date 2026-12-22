import { describe, expect, it } from "vitest";
import {
  cambiarEstadoCitaCon,
  cancelarMiCitaCon,
  consultarDiasConHuecosCon,
  consultarHuecosCon,
  listarCitasAdminCon,
  obtenerMiCitaCon,
  listarMisCitasCon,
  reservarCitaCon,
} from "@/funcionalidades/citas/datos";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";
import { diaConHuecos, servicioCorto } from "../soporte/utilidades";

// Operaciones de citas del servidor: válido, inválido, sin sesión y sin permiso.
describe("servidor: citas", () => {
  const u = prepararUsuarios();
  const visitante = crearVisitante();

  async function huecoLibre() {
    const servicio = await servicioCorto(visitante);
    const { fecha, huecos } = await diaConHuecos(visitante, servicio.id, 1);
    return { servicio, fecha, inicio: huecos[0]! };
  }

  describe("consultar huecos", () => {
    it("válido, también sin sesión", async () => {
      const { servicio, fecha } = await huecoLibre();
      const r = await consultarHuecosCon(visitante, { servicioId: servicio.id, fecha });
      expect(r.ok && r.datos.length).toBeGreaterThan(0);
    });

    it("inválido", async () => {
      const r = await consultarHuecosCon(visitante, { servicioId: "abc", fecha: "ayer" });
      expect(r).toMatchObject({ ok: false, codigo: "datos_no_validos" });
      expect(!r.ok && Object.keys(r.campos ?? {})).toEqual(["servicioId", "fecha"]);
    });
  });

  describe("reservar", () => {
    it("válido: el precio y el cliente los pone la base de datos", async () => {
      const { servicio, inicio } = await huecoLibre();
      const r = await reservarCitaCon(u.a.db, {
        servicioId: servicio.id,
        inicio,
        precioCentimos: 0,
      });
      expect(r).toMatchObject({
        ok: true,
        datos: { estado: "pendiente", precioCentimos: servicio.precio_centimos },
      });
    });

    it("inválido", async () => {
      const r = await reservarCitaCon(u.a.db, { servicioId: 1, inicio: "2027-01-01 10:00" });
      expect(r).toMatchObject({ ok: false, codigo: "datos_no_validos" });
    });

    it("sin sesión", async () => {
      const { servicio, inicio } = await huecoLibre();
      const r = await reservarCitaCon(visitante, { servicioId: servicio.id, inicio });
      expect(r).toMatchObject({
        ok: false,
        codigo: "sin_sesion",
        mensaje: "Inicia sesión para continuar.",
      });
    });

    it("hueco ocupado: mensaje claro en español", async () => {
      const { servicio, inicio } = await huecoLibre();
      expect((await reservarCitaCon(u.a.db, { servicioId: servicio.id, inicio })).ok).toBe(true);
      const r = await reservarCitaCon(u.b.db, { servicioId: servicio.id, inicio });
      expect(r).toMatchObject({
        ok: false,
        codigo: "hueco_ocupado",
        mensaje: "Ese hueco se acaba de ocupar, elige otro.",
      });
    });
  });

  describe("mis citas", () => {
    it("válido: solo las propias y solo los campos necesarios", async () => {
      const r = await listarMisCitasCon(u.a.db);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.datos.proximas.length).toBeGreaterThan(0);
      expect(Object.keys(r.datos.proximas[0]!).sort()).toEqual(
        [
          "duracionMinutos",
          "estado",
          "fin",
          "id",
          "inicio",
          "precioCentimos",
          "servicioNombre",
        ].sort(),
      );
      const deB = await listarMisCitasCon(u.b.db);
      const idsA = new Set(r.datos.proximas.map((c) => c.id));
      expect(deB.ok && deB.datos.proximas.some((c) => idsA.has(c.id))).toBe(false);
    });

    it("sin sesión", async () => {
      expect(await listarMisCitasCon(visitante)).toMatchObject({ ok: false, codigo: "sin_sesion" });
    });
  });

  describe("cancelar", () => {
    it("válido", async () => {
      const mias = await listarMisCitasCon(u.a.db);
      const cita = mias.ok ? mias.datos.proximas[0]! : null;
      const r = await cancelarMiCitaCon(u.a.db, { citaId: cita!.id });
      expect(r).toMatchObject({ ok: true, datos: { estado: "cancelada" } });
    });

    it("inválido", async () => {
      expect(await cancelarMiCitaCon(u.a.db, { citaId: "no-es-un-id" })).toMatchObject({
        ok: false,
        codigo: "datos_no_validos",
      });
    });

    it("sin sesión", async () => {
      const r = await cancelarMiCitaCon(visitante, { citaId: crypto.randomUUID() });
      expect(r).toMatchObject({ ok: false, codigo: "sin_sesion" });
    });

    it("sin permiso: B no puede cancelar la cita de A", async () => {
      const { servicio, inicio } = await huecoLibre();
      const reserva = await reservarCitaCon(u.a.db, { servicioId: servicio.id, inicio });
      const citaId = reserva.ok ? reserva.datos.id : "";
      expect(await cancelarMiCitaCon(u.b.db, { citaId })).toMatchObject({
        ok: false,
        codigo: "cita_no_encontrada",
      });
    });
  });

  describe("cambiar estado (administradora)", () => {
    it("válido", async () => {
      const mias = await listarMisCitasCon(u.a.db);
      const cita = mias.ok ? mias.datos.proximas.find((c) => c.estado === "pendiente") : undefined;
      const r = await cambiarEstadoCitaCon(u.admin.db, { citaId: cita!.id, estado: "confirmada" });
      expect(r).toMatchObject({ ok: true, datos: { estado: "confirmada" } });
    });

    it("inválido", async () => {
      const r = await cambiarEstadoCitaCon(u.admin.db, {
        citaId: crypto.randomUUID(),
        estado: "gratis",
      });
      expect(r).toMatchObject({ ok: false, codigo: "datos_no_validos" });
    });

    it("sin sesión", async () => {
      const r = await cambiarEstadoCitaCon(visitante, {
        citaId: crypto.randomUUID(),
        estado: "confirmada",
      });
      expect(r).toMatchObject({ ok: false, codigo: "sin_sesion" });
    });

    it("sin permiso: un cliente", async () => {
      const r = await cambiarEstadoCitaCon(u.a.db, {
        citaId: crypto.randomUUID(),
        estado: "confirmada",
      });
      expect(r).toMatchObject({ ok: false, codigo: "sin_permiso" });
    });
  });

  describe("listado de administración", () => {
    const periodo = () => ({
      desde: new Date().toISOString(),
      hasta: new Date(Date.now() + 60 * 86_400_000).toISOString(),
    });

    it("válido: incluye nombre y teléfono del cliente, y busca por nombre", async () => {
      const r = await listarCitasAdminCon(u.admin.db, { ...periodo(), busqueda: "Cliente A" });
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.datos.length).toBeGreaterThan(0);
      expect(r.datos.every((c) => c.cliente.nombre.includes("Cliente A"))).toBe(true);
      expect(r.datos[0]!.cliente.telefono).toMatch(/^\+?\d{9,15}$/);
    });

    it("busca también por teléfono, aunque se escriba con espacios", async () => {
      const todas = await listarCitasAdminCon(u.admin.db, periodo());
      const telefono = todas.ok
        ? todas.datos.find((c) => c.cliente.telefono)?.cliente.telefono
        : null;
      expect(telefono).toBeTruthy();
      const trozo = `${telefono!.slice(-6, -3)} ${telefono!.slice(-3)}`;
      const r = await listarCitasAdminCon(u.admin.db, { ...periodo(), busqueda: trozo });
      expect(r.ok && r.datos.length).toBeGreaterThan(0);
      expect(r.ok && r.datos.every((c) => c.cliente.telefono?.includes(telefono!.slice(-6)))).toBe(
        true,
      );
    });

    it("la búsqueda trata % y _ como texto, no como comodines", async () => {
      const r = await listarCitasAdminCon(u.admin.db, { ...periodo(), busqueda: "%" });
      expect(r).toMatchObject({ ok: true, datos: [] });
    });

    it("inválido", async () => {
      const r = await listarCitasAdminCon(u.admin.db, { desde: "ayer", hasta: "hoy" });
      expect(r).toMatchObject({ ok: false, codigo: "datos_no_validos" });
    });

    it("sin sesión y sin permiso", async () => {
      expect(await listarCitasAdminCon(visitante, periodo())).toMatchObject({
        codigo: "sin_sesion",
      });
      expect(await listarCitasAdminCon(u.a.db, periodo())).toMatchObject({ codigo: "sin_permiso" });
    });
  });

  describe("consultar días con huecos", () => {
    const hoy = () => new Date().toISOString().slice(0, 10);
    const enDias = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

    it("válido y sin sesión: coincide con los huecos de cada día", async () => {
      const servicio = await servicioCorto(visitante);
      const r = await consultarDiasConHuecosCon(visitante, {
        servicioId: servicio.id,
        desde: hoy(),
        hasta: enDias(14),
      });
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.datos.length).toBeGreaterThan(0);
      const { fecha } = await diaConHuecos(visitante, servicio.id, 1);
      expect(r.datos).toContain(fecha);
      // Ningún sábado ni domingo (el salón abre de lunes a viernes).
      for (const dia of r.datos)
        expect([0, 6]).not.toContain(new Date(`${dia}T12:00:00Z`).getUTCDay());
    });

    it("inválido: rango al revés o demasiado largo", async () => {
      const servicio = await servicioCorto(visitante);
      const alReves = await consultarDiasConHuecosCon(visitante, {
        servicioId: servicio.id,
        desde: enDias(5),
        hasta: hoy(),
      });
      expect(alReves).toMatchObject({ ok: false, codigo: "datos_no_validos" });
      const largo = await consultarDiasConHuecosCon(visitante, {
        servicioId: servicio.id,
        desde: hoy(),
        hasta: enDias(200),
      });
      expect(largo).toMatchObject({ ok: false, codigo: "datos_no_validos" });
    });

    it("la base de datos recorta el rango aunque se la llame directamente", async () => {
      const servicio = await servicioCorto(visitante);
      const { data, error } = await visitante.rpc("dias_con_huecos", {
        p_servicio_id: servicio.id,
        p_desde: hoy(),
        p_hasta: enDias(3650),
      });
      expect(error).toBeNull();
      expect((data as string[]).every((dia) => dia <= enDias(63))).toBe(true);
    });
  });

  describe("obtener mi cita", () => {
    it("válido: la dueña la ve", async () => {
      const { servicio, inicio } = await huecoLibre();
      const reserva = await reservarCitaCon(u.b.db, { servicioId: servicio.id, inicio });
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;
      const r = await obtenerMiCitaCon(u.b.db, { citaId: reserva.datos.id });
      expect(r).toMatchObject({ ok: true, datos: { id: reserva.datos.id, estado: "pendiente" } });

      // Otra clienta no la ve: responde como si no existiera.
      const ajena = await obtenerMiCitaCon(u.a.db, { citaId: reserva.datos.id });
      expect(ajena).toMatchObject({ ok: false, codigo: "no_encontrado" });
      await cancelarMiCitaCon(u.b.db, { citaId: reserva.datos.id });
    });

    it("inválido y sin sesión", async () => {
      expect(await obtenerMiCitaCon(u.a.db, { citaId: "123" })).toMatchObject({
        ok: false,
        codigo: "datos_no_validos",
      });
      expect(await obtenerMiCitaCon(visitante, { citaId: crypto.randomUUID() })).toMatchObject({
        ok: false,
        codigo: "sin_sesion",
      });
    });
  });
});
