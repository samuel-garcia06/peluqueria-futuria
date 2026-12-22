import { describe, expect, it } from "vitest";
import {
  actualizarServicioCon,
  cambiarActivoServicioCon,
  crearServicioCon,
  listarServiciosActivosCon,
  listarServiciosAdminCon,
  reordenarServiciosCon,
} from "@/funcionalidades/servicios/datos";
import { crearVisitante } from "../soporte/clientes";
import { esLocal } from "../soporte/entorno";
import { prepararUsuarios } from "../soporte/preparacion";

const nuevo = {
  nombre: "[prueba] servicio del servidor",
  categoria: "Pruebas",
  precioCentimos: 1234,
  duracionMinutos: 20,
  orden: 9990,
  activo: false,
};

describe("servidor: servicios", () => {
  const u = prepararUsuarios();
  const visitante = crearVisitante();

  it("listar activos: válido y público, solo campos públicos", async () => {
    const r = await listarServiciosActivosCon(visitante);
    expect(r.ok && r.datos.length).toBeGreaterThan(0);
    if (!r.ok) return;
    expect(Object.keys(r.datos[0]!).sort()).toEqual(
      ["categoria", "descripcion", "duracionMinutos", "id", "nombre", "precioCentimos"].sort(),
    );
  });

  it("listar para administración: sin sesión y sin permiso", async () => {
    expect(await listarServiciosAdminCon(visitante)).toMatchObject({ codigo: "sin_sesion" });
    expect(await listarServiciosAdminCon(u.a.db)).toMatchObject({ codigo: "sin_permiso" });
    expect((await listarServiciosAdminCon(u.admin.db)).ok).toBe(true);
  });

  // Los servicios no se pueden borrar: crear uno de verdad solo en Supabase local.
  it.runIf(esLocal)("crear: válido (inactivo, así no aparece en la web)", async () => {
    const r = await crearServicioCon(u.admin.db, nuevo);
    expect(r).toMatchObject({ ok: true, datos: { nombre: nuevo.nombre, activo: false } });
    const publicos = await listarServiciosActivosCon(visitante);
    expect(publicos.ok && publicos.datos.some((s) => s.nombre === nuevo.nombre)).toBe(false);
  });

  it("crear: inválido, sin sesión y sin permiso", async () => {
    const r = await crearServicioCon(u.admin.db, {
      ...nuevo,
      duracionMinutos: 7,
      precioCentimos: -5,
    });
    expect(r).toMatchObject({ ok: false, codigo: "datos_no_validos" });
    expect(!r.ok && Object.keys(r.campos ?? {}).sort()).toEqual([
      "duracionMinutos",
      "precioCentimos",
    ]);
    expect(await crearServicioCon(visitante, nuevo)).toMatchObject({ codigo: "sin_sesion" });
    expect(await crearServicioCon(u.a.db, nuevo)).toMatchObject({ codigo: "sin_permiso" });
  });

  it("actualizar y activar/desactivar: válido (y se deja como estaba)", async () => {
    const lista = await listarServiciosAdminCon(u.admin.db);
    const servicio = lista.ok ? lista.datos.find((s) => s.activo)! : null;
    const original = servicio!;
    try {
      const cambio = await actualizarServicioCon(u.admin.db, {
        id: original.id,
        precioCentimos: original.precioCentimos + 100,
      });
      // Cambiar solo el precio no toca el resto de campos.
      expect(cambio).toMatchObject({
        ok: true,
        datos: { ...original, precioCentimos: original.precioCentimos + 100 },
      });
      const apagado = await cambiarActivoServicioCon(u.admin.db, {
        id: original.id,
        activo: false,
      });
      expect(apagado).toMatchObject({ ok: true, datos: { activo: false } });
      const publicos = await listarServiciosActivosCon(visitante);
      expect(publicos.ok && publicos.datos.some((s) => s.id === original.id)).toBe(false);
    } finally {
      await actualizarServicioCon(u.admin.db, {
        id: original.id,
        precioCentimos: original.precioCentimos,
        activo: true,
      });
    }
  });

  it("actualizar: inválido, sin sesión, sin permiso y servicio inexistente", async () => {
    expect(await actualizarServicioCon(u.admin.db, { id: 1 })).toMatchObject({
      codigo: "datos_no_validos",
    });
    expect(await actualizarServicioCon(visitante, { id: 1, precioCentimos: 1 })).toMatchObject({
      codigo: "sin_sesion",
    });
    expect(await actualizarServicioCon(u.a.db, { id: 1, precioCentimos: 1 })).toMatchObject({
      codigo: "sin_permiso",
    });
    expect(await cambiarActivoServicioCon(u.a.db, { id: 1, activo: false })).toMatchObject({
      codigo: "sin_permiso",
    });
    expect(
      await actualizarServicioCon(u.admin.db, { id: 999_999, precioCentimos: 1 }),
    ).toMatchObject({
      codigo: "no_encontrado",
    });
  });

  it("reordenar: válido (mismo orden actual), inválido, sin sesión y sin permiso", async () => {
    const lista = await listarServiciosAdminCon(u.admin.db);
    const ids = lista.ok ? lista.datos.map((s) => s.id) : [];
    expect(await reordenarServiciosCon(u.admin.db, { ids })).toEqual({ ok: true, datos: null });
    expect(await reordenarServiciosCon(u.admin.db, { ids: [1, 1] })).toMatchObject({
      codigo: "datos_no_validos",
    });
    expect(await reordenarServiciosCon(visitante, { ids })).toMatchObject({ codigo: "sin_sesion" });
    expect(await reordenarServiciosCon(u.a.db, { ids })).toMatchObject({ codigo: "sin_permiso" });
  });
});
