import { describe, expect, it } from "vitest";
import { actualizarMiPerfilCon, obtenerMiPerfilCon } from "@/funcionalidades/cuentas/datos";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";

describe("servidor: perfil", () => {
  const u = prepararUsuarios();
  const visitante = crearVisitante();

  it("obtener: válido (solo nombre y teléfono) y sin sesión", async () => {
    expect(await obtenerMiPerfilCon(u.a.db)).toEqual({
      ok: true,
      datos: { nombre: "Cliente A Prueba", telefono: "600000001" },
    });
    expect(await obtenerMiPerfilCon(visitante)).toMatchObject({ codigo: "sin_sesion" });
  });

  it("actualizar: válido, normaliza el teléfono y no deja tocar otros campos", async () => {
    const r = await actualizarMiPerfilCon(u.a.db, {
      nombre: " Cliente A Prueba ",
      telefono: "600 00 00 01",
      id: u.b.id, // intento de editar a otra persona: se descarta
    });
    expect(r).toEqual({ ok: true, datos: { nombre: "Cliente A Prueba", telefono: "600000001" } });
    expect(
      (await obtenerMiPerfilCon(u.b.db)).ok && (await obtenerMiPerfilCon(u.b.db)),
    ).toMatchObject({
      datos: { nombre: "Cliente B Prueba" },
    });
  });

  it("actualizar: inválido y sin sesión", async () => {
    const r = await actualizarMiPerfilCon(u.a.db, { nombre: "", telefono: "abc" });
    expect(!r.ok && Object.keys(r.campos ?? {}).sort()).toEqual(["nombre", "telefono"]);
    expect(
      await actualizarMiPerfilCon(visitante, { nombre: "X", telefono: "600000000" }),
    ).toMatchObject({
      codigo: "sin_sesion",
    });
  });
});
