import { describe, expect, it, vi } from "vitest";
import { cambiarEstadoCitaCon } from "@/funcionalidades/citas/datos";
import { crearServicioCon } from "@/funcionalidades/servicios/datos";
import { prepararUsuarios } from "../soporte/preparacion";

// Una acción de administración llamada por un cliente se rechaza dos veces: en el servidor
// (antes de tocar los datos) y, si el servidor fallara, también en la base de datos.
describe("acción de administración llamada por un cliente", () => {
  const u = prepararUsuarios();

  it("el servidor la rechaza sin llegar a ejecutar la operación", async () => {
    const rpc = vi.spyOn(u.a.db, "rpc");
    const from = vi.spyOn(u.a.db, "from");
    try {
      const r = await cambiarEstadoCitaCon(u.a.db, {
        citaId: crypto.randomUUID(),
        estado: "cancelada",
      });
      expect(r).toMatchObject({ ok: false, codigo: "sin_permiso" });
      // Solo se preguntó "¿soy administradora?"; la operación no llegó a lanzarse.
      expect(rpc.mock.calls.map(([nombre]) => nombre)).toEqual(["soy_administradora"]);

      rpc.mockClear();
      const s = await crearServicioCon(u.a.db, {
        nombre: "Intruso",
        categoria: "X",
        precioCentimos: 0,
        duracionMinutos: 15,
      });
      expect(s).toMatchObject({ ok: false, codigo: "sin_permiso" });
      expect(from).not.toHaveBeenCalled();
    } finally {
      rpc.mockRestore();
      from.mockRestore();
    }
  });

  it("la base de datos también la rechaza si alguien se salta el servidor", async () => {
    const estado = await u.a.db.rpc("cambiar_estado_cita", {
      p_cita_id: crypto.randomUUID(),
      p_estado: "cancelada",
    });
    expect(estado.error?.message).toBe("sin_permiso");
    const servicio = await u.a.db
      .from("servicios")
      .insert({ nombre: "Intruso", categoria: "X", precio_centimos: 0, duracion_minutos: 15 });
    expect(servicio.error?.code).toBe("42501");
  });
});
