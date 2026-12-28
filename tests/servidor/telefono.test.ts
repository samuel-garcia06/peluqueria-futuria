import { describe, expect, it } from "vitest";
import {
  apuntarCitaCon,
  cambiarEstadoCitaCon,
  listarCitasAdminCon,
} from "@/funcionalidades/citas/datos";
import { crearCierreCon, eliminarCierreCon } from "@/funcionalidades/horario/datos";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";
import { diaConHuecos, servicioCorto, sumarMinutos } from "../soporte/utilidades";

// Una cita apuntada por teléfono tiene que verse en todos los sitios del panel.
describe("servidor: citas por teléfono", () => {
  const u = prepararUsuarios();
  const visitante = crearVisitante();
  const periodo = () => ({
    desde: new Date().toISOString(),
    hasta: new Date(Date.now() + 60 * 86_400_000).toISOString(),
  });
  async function entrada() {
    const servicio = await servicioCorto(visitante);
    const { huecos } = await diaConHuecos(visitante, servicio.id, 1);
    return {
      servicioId: servicio.id,
      inicio: huecos[0]!,
      nombre: "  Rosa Núñez Llamada ",
      telefono: "622 33 44 55",
    };
  }

  it("se apunta, se ve, se encuentra, avisa en los cierres y se completa o cancela", async () => {
    const datos = await entrada();
    const r = await apuntarCitaCon(u.admin.db, datos);
    expect(r).toMatchObject({ ok: true, datos: { estado: "confirmada" } });
    if (!r.ok) return;
    const { id } = r.datos;
    const esperada = {
      id,
      porTelefono: true,
      cliente: { nombre: "Rosa Núñez Llamada", telefono: "622334455" },
    };

    for (const busqueda of [undefined, "núñez lla", "622 334", "33 44 55"]) {
      const lista = await listarCitasAdminCon(u.admin.db, { ...periodo(), busqueda });
      expect(lista.ok && lista.datos.find((c) => c.id === id), busqueda).toMatchObject(esperada);
    }

    const cierre = await crearCierreCon(u.admin.db, {
      inicio: datos.inicio,
      fin: sumarMinutos(datos.inicio, 60),
      motivo: "[prueba] aviso teléfono",
    });
    expect(cierre.ok && cierre.datos.citasAfectadas.find((c) => c.id === id)).toMatchObject(
      esperada,
    );
    if (cierre.ok) await eliminarCierreCon(u.admin.db, { id: cierre.datos.cierre.id });

    const cancelada = await cambiarEstadoCitaCon(u.admin.db, { citaId: id, estado: "cancelada" });
    expect(cancelada).toMatchObject({ ok: true, datos: { estado: "cancelada" } });
  });

  it("la búsqueda junta citas con cuenta y sin ella, por orden de hora", async () => {
    const todas = await listarCitasAdminCon(u.admin.db, { ...periodo(), busqueda: "a" });
    expect(todas.ok).toBe(true);
    if (!todas.ok) return;
    const horas = todas.datos.map((c) => Date.parse(c.inicio));
    expect(horas).toEqual([...horas].sort((a, b) => a - b));
    expect(new Set(todas.datos.map((c) => c.id)).size).toBe(todas.datos.length);
  });

  it("inválido, sin sesión y sin permiso", async () => {
    const datos = await entrada();
    const mal = await apuntarCitaCon(u.admin.db, { ...datos, nombre: " ", telefono: "abc" });
    expect(mal).toMatchObject({ ok: false, codigo: "datos_no_validos" });
    expect(!mal.ok && Object.keys(mal.campos ?? {})).toEqual(["nombre", "telefono"]);
    expect(await apuntarCitaCon(visitante, datos)).toMatchObject({ codigo: "sin_sesion" });
    expect(await apuntarCitaCon(u.a.db, datos)).toMatchObject({ codigo: "sin_permiso" });
  });
});
