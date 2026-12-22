import { describe, expect, it } from "vitest";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";
import { diaConHuecos, esperarDenegado, esperarError, servicioCorto } from "../soporte/utilidades";

const NOMBRE_INACTIVO = "[prueba] servicio inactivo";

describe("administradora", () => {
  const usuarios = prepararUsuarios();

  it("ve las citas y perfiles de todos los clientes", async () => {
    const { a, b, admin } = usuarios;
    const servicio = await servicioCorto(a.db);
    const { huecos } = await diaConHuecos(a.db, servicio.id, 1);
    const reserva = await a.db.rpc("reservar_cita", {
      p_servicio_id: servicio.id,
      p_inicio: huecos[0],
    });
    expect(reserva.error).toBeNull();

    const citas = await admin.db.from("citas").select("cliente_id").eq("cliente_id", a.id);
    expect(citas.data?.length).toBeGreaterThan(0);
    const perfiles = await admin.db.from("perfiles").select("id").in("id", [a.id, b.id]);
    expect(perfiles.data).toHaveLength(2);
  });

  it("cambia estados solo con transiciones válidas", async () => {
    const { a, admin } = usuarios;
    const { data: cita } = await a.db
      .from("citas")
      .select("id")
      .eq("estado", "pendiente")
      .limit(1)
      .single();
    const confirmar = await admin.db.rpc("cambiar_estado_cita", {
      p_cita_id: cita!.id,
      p_estado: "confirmada",
    });
    expect(confirmar.error).toBeNull();
    esperarError(
      (await admin.db.rpc("cambiar_estado_cita", { p_cita_id: cita!.id, p_estado: "pendiente" }))
        .error,
      "transicion_no_valida",
    );
    esperarError(
      (await admin.db.rpc("cambiar_estado_cita", { p_cita_id: cita!.id, p_estado: "completada" }))
        .error,
      "cita_no_iniciada",
    );
    esperarError(
      (await admin.db.rpc("cambiar_estado_cita", { p_cita_id: cita!.id, p_estado: "inventado" }))
        .error,
      "transicion_no_valida",
    );
  });

  it("cambiar el precio de un servicio no altera las citas ya reservadas", async () => {
    const { a, admin } = usuarios;
    const servicio = await servicioCorto(a.db);
    const { data: cita } = await a.db
      .from("citas")
      .select("id, precio_centimos")
      .eq("servicio_id", servicio.id)
      .in("estado", ["pendiente", "confirmada"])
      .limit(1)
      .single();
    try {
      const cambio = await admin.db
        .from("servicios")
        .update({ precio_centimos: servicio.precio_centimos + 100 })
        .eq("id", servicio.id)
        .select("precio_centimos")
        .single();
      expect(cambio.error).toBeNull();
      const despues = await a.db
        .from("citas")
        .select("precio_centimos")
        .eq("id", cita!.id)
        .single();
      expect(despues.data?.precio_centimos).toBe(cita!.precio_centimos);
    } finally {
      await admin.db
        .from("servicios")
        .update({ precio_centimos: servicio.precio_centimos })
        .eq("id", servicio.id);
    }
  });

  it("un servicio inactivo no se ve ni se puede reservar, y no se puede borrar", async () => {
    const { a, admin } = usuarios;
    // Se reutiliza entre ejecuciones porque los servicios no se pueden borrar.
    let { data: inactivo } = await admin.db
      .from("servicios")
      .select("id")
      .eq("nombre", NOMBRE_INACTIVO)
      .maybeSingle();
    if (!inactivo) {
      const creado = await admin.db
        .from("servicios")
        .insert({
          nombre: NOMBRE_INACTIVO,
          categoria: "Pruebas",
          precio_centimos: 100,
          duracion_minutos: 15,
          orden: 9999,
          activo: false,
        })
        .select("id")
        .single();
      expect(creado.error).toBeNull();
      inactivo = creado.data;
    }
    const id = inactivo!.id;

    const visto = await crearVisitante().from("servicios").select("id").eq("id", id);
    expect(visto.data).toEqual([]);
    expect((await a.db.from("servicios").select("id").eq("id", id)).data).toEqual([]);
    const huecos = await crearVisitante().rpc("huecos_disponibles", {
      p_servicio_id: id,
      p_fecha: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10),
    });
    expect(huecos.data).toEqual([]);
    const servicio = await servicioCorto(a.db);
    const { huecos: libres } = await diaConHuecos(a.db, servicio.id, 1);
    esperarError(
      (await a.db.rpc("reservar_cita", { p_servicio_id: id, p_inicio: libres[0] })).error,
      "servicio_no_disponible",
    );

    esperarDenegado((await admin.db.from("servicios").delete().eq("id", id)).error);
  });

  it("gestiona cierres y lee su motivo interno", async () => {
    const { admin } = usuarios;
    const inicio = new Date(Date.now() + 90 * 86_400_000);
    const { data: cierre, error } = await admin.db
      .from("cierres")
      .insert({
        inicio: inicio.toISOString(),
        fin: new Date(inicio.getTime() + 86_400_000).toISOString(),
        motivo: "[prueba] vacaciones",
      })
      .select("id")
      .single();
    expect(error).toBeNull();
    try {
      const { data } = await admin.db.rpc("cierres_con_motivo");
      const propio = (data as { id: number; motivo: string }[]).find((c) => c.id === cierre!.id);
      expect(propio?.motivo).toBe("[prueba] vacaciones");
    } finally {
      const borrado = await admin.db.from("cierres").delete().eq("id", cierre!.id).select("id");
      expect(borrado.data).toHaveLength(1);
    }
  });

  it("no puede insertar citas directamente ni saltarse las funciones", async () => {
    const { a, admin } = usuarios;
    esperarDenegado(
      (
        await admin.db.from("citas").insert({
          cliente_id: a.id,
          servicio_id: 1,
          inicio: new Date().toISOString(),
          fin: new Date().toISOString(),
          servicio_nombre: "x",
          precio_centimos: 0,
          duracion_minutos: 1,
        })
      ).error,
    );
  });
});
