import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";
import {
  cancelarCitasActivas,
  diaConHuecos,
  esperarDenegado,
  esperarError,
  huecosDe,
  servicioCorto,
  sumarMinutos,
} from "../soporte/utilidades";

const PREFIJO = "[prueba] Teléfono";

// Citas que apunta la administradora para quien llama sin tener cuenta.
describe("citas por teléfono", () => {
  const u = prepararUsuarios();
  const visitante = crearVisitante();
  let servicio: Awaited<ReturnType<typeof servicioCorto>>;

  const apuntar = (db: SupabaseClient, inicio: string, cambios: Record<string, unknown> = {}) =>
    db.rpc("apuntar_cita", {
      p_servicio_id: servicio.id,
      p_inicio: inicio,
      p_nombre: `${PREFIJO} Ana`,
      p_telefono: "611222333",
      ...cambios,
    });
  const unHueco = async () => (await diaConHuecos(visitante, servicio.id, 1)).huecos[0]!;

  async function cancelarLasDeAqui() {
    const { data, error } = await u.admin.db
      .from("citas")
      .select("id")
      .like("contacto_nombre", `${PREFIJO}%`)
      .eq("estado", "confirmada");
    if (error) throw error;
    for (const { id } of data) {
      await u.admin.db.rpc("cambiar_estado_cita", { p_cita_id: id, p_estado: "cancelada" });
    }
  }
  beforeAll(async () => {
    servicio = await servicioCorto(visitante);
    await cancelarLasDeAqui();
  });
  afterAll(cancelarLasDeAqui);

  it("la administradora apunta: confirmada, sin cliente y con los datos del servicio", async () => {
    const hueco = await unHueco();
    const { data, error } = await apuntar(u.admin.db, hueco);
    expect(error).toBeNull();
    expect(data).toMatchObject({
      cliente_id: null,
      contacto_nombre: `${PREFIJO} Ana`,
      contacto_telefono: "611222333",
      estado: "confirmada",
      precio_centimos: servicio.precio_centimos,
      duracion_minutos: servicio.duracion_minutos,
    });
    expect(Date.parse(data.fin) - Date.parse(data.inicio)).toBe(servicio.duracion_minutos * 60_000);
    // El hueco deja de ofrecerse en la web y nadie puede reservarlo.
    expect(await huecosDe(visitante, servicio.id, hueco.slice(0, 10))).not.toContain(
      Date.parse(hueco),
    );
    esperarError(
      (await u.a.db.rpc("reservar_cita", { p_servicio_id: servicio.id, p_inicio: hueco })).error,
      "hueco_ocupado",
    );
    esperarError((await apuntar(u.admin.db, hueco)).error, "hueco_ocupado");
  });

  it("ni un visitante ni un cliente pueden usar la función", async () => {
    const hueco = await unHueco();
    esperarDenegado((await apuntar(visitante, hueco)).error);
    const { error } = await apuntar(u.a.db, hueco);
    esperarError(error, "sin_permiso");
    expect(error?.code).toBe("42501");
  });

  it("ni un visitante ni un cliente leen estas citas ni sus contactos", async () => {
    const { data: deAdmin } = await u.admin.db
      .from("citas")
      .select("id")
      .not("contacto_nombre", "is", null);
    expect(deAdmin!.length).toBeGreaterThan(0);
    esperarDenegado((await visitante.from("citas").select("contacto_telefono")).error);
    const deCliente = await u.a.db
      .from("citas")
      .select("id, contacto_nombre, contacto_telefono")
      .or("cliente_id.is.null,contacto_nombre.not.is.null");
    expect(deCliente).toMatchObject({ error: null, data: [] });
    // Tampoco puede cancelarla aunque sepa su identificador.
    esperarError(
      (await u.a.db.rpc("cancelar_mi_cita", { p_cita_id: deAdmin![0]!.id })).error,
      "cita_no_encontrada",
    );
  });

  it("nadie escribe estas citas directamente, ni la administradora", async () => {
    const hueco = await unHueco();
    const fila = {
      contacto_nombre: PREFIJO,
      contacto_telefono: "611222333",
      servicio_id: servicio.id,
      inicio: hueco,
      fin: sumarMinutos(hueco, 30),
      servicio_nombre: "x",
      precio_centimos: 0,
      duracion_minutos: 30,
    };
    for (const db of [visitante, u.a.db, u.admin.db]) {
      esperarDenegado((await db.from("citas").insert(fila)).error);
      esperarDenegado(
        (await db.from("citas").update({ contacto_nombre: "x" }).eq("servicio_id", servicio.id))
          .error,
      );
    }
  });

  it("web y teléfono a la vez en el mismo hueco: solo entra una", async () => {
    await cancelarCitasActivas(u.admin, [u.a.id]);
    for (let vez = 0; vez < 5; vez++) {
      const hueco = await unHueco();
      const r = await Promise.all([
        u.a.db.rpc("reservar_cita", { p_servicio_id: servicio.id, p_inicio: hueco }),
        apuntar(u.admin.db, hueco),
      ]);
      expect(r.filter((x) => x.error === null)).toHaveLength(1);
      esperarError(r.find((x) => x.error !== null)!.error, "hueco_ocupado");
      await cancelarCitasActivas(u.admin, [u.a.id]);
    }
  });

  it("rechaza solapes parciales, pasado, rejilla, horario y demasiado lejos", async () => {
    // Se llena un hueco y se intenta un servicio más largo que empieza 15 minutos antes.
    const { fecha, huecos } = await diaConHuecos(visitante, servicio.id, 6);
    const hueco = huecos[2]!;
    expect((await apuntar(u.admin.db, hueco)).error).toBeNull();
    const { data: largo } = await visitante
      .from("servicios")
      .select("id, duracion_minutos")
      .gt("duracion_minutos", 15)
      .order("duracion_minutos")
      .limit(1)
      .single();
    esperarError(
      (await apuntar(u.admin.db, sumarMinutos(hueco, -15), { p_servicio_id: largo!.id })).error,
      "hueco_ocupado",
    );
    esperarError(
      (await apuntar(u.admin.db, sumarMinutos(hueco, -365 * 1440))).error,
      "en_el_pasado",
    );
    esperarError((await apuntar(u.admin.db, sumarMinutos(hueco, 7))).error, "fuera_de_rejilla");
    esperarError((await apuntar(u.admin.db, `${fecha}T22:00:00Z`)).error, "fuera_de_horario");
    esperarError(
      (await apuntar(u.admin.db, sumarMinutos(hueco, 70 * 1440))).error,
      "demasiado_lejos",
    );
  });

  it("respeta los cierres", async () => {
    const hueco = await unHueco();
    const { data: cierre, error } = await u.admin.db
      .from("cierres")
      .insert({ inicio: hueco, fin: sumarMinutos(hueco, 60), motivo: "[prueba] teléfono" })
      .select("id")
      .single();
    expect(error).toBeNull();
    try {
      esperarError((await apuntar(u.admin.db, hueco)).error, "cerrado");
    } finally {
      await u.admin.db.from("cierres").delete().eq("id", cierre!.id);
    }
  });

  it("rechaza un servicio inactivo o inexistente", async () => {
    const hueco = await unHueco();
    esperarError(
      (await apuntar(u.admin.db, hueco, { p_servicio_id: 999_999 })).error,
      "servicio_no_disponible",
    );
    const { data: inactivo, error } = await u.admin.db
      .from("servicios")
      .insert({
        nombre: "[prueba] Inactivo teléfono",
        descripcion: "",
        categoria: "Prueba",
        precio_centimos: 1000,
        duracion_minutos: 30,
        activo: false,
      })
      .select("id")
      .single();
    expect(error).toBeNull();
    esperarError(
      (await apuntar(u.admin.db, hueco, { p_servicio_id: inactivo!.id })).error,
      "servicio_no_disponible",
    );
  });

  it.each([
    ["nombre vacío", { p_nombre: "" }],
    ["nombre con espacios alrededor", { p_nombre: " Ana " }],
    ["nombre de 81 letras", { p_nombre: "a".repeat(81) }],
    ["nombre con caracteres invisibles", { p_nombre: "Ana\u200b" }],
    ["sin nombre", { p_nombre: null }],
    ["teléfono con letras", { p_telefono: "61122233a" }],
    ["teléfono corto", { p_telefono: "12345" }],
    ["sin teléfono", { p_telefono: null }],
    ["sin hora", { p_inicio: null }],
  ])("rechaza datos no válidos: %s", async (_, cambios) => {
    esperarError((await apuntar(u.admin.db, await unHueco(), cambios)).error, "datos_no_validos");
  });

  it("no cuentan ni las 3 citas ni las 2 horas de antelación", async () => {
    const { huecos } = await diaConHuecos(visitante, servicio.id, 20);
    for (const hueco of huecos.filter((_, i) => i % 4 === 0).slice(0, 4)) {
      expect((await apuntar(u.admin.db, hueco)).error).toBeNull();
    }
    // Dentro de menos de 2 horas: puede no estar abierto (depende de cuándo se pruebe), pero
    // nunca se rechaza por falta de antelación.
    const cuarto = 15 * 60_000;
    const enseguida = new Date(Math.ceil((Date.now() + 60_000) / cuarto) * cuarto).toISOString();
    const { error } = await apuntar(u.admin.db, enseguida);
    expect([undefined, "fuera_de_horario", "hueco_ocupado", "cerrado"]).toContain(error?.message);
  });
});
