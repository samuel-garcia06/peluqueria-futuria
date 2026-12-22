import { describe, expect, it } from "vitest";
import { prepararUsuarios } from "../soporte/preparacion";
import {
  cancelarCitasActivas,
  diaConHuecos,
  esperarError,
  huecosDe,
  servicioCorto,
  sumarMinutos,
} from "../soporte/utilidades";

type Cita = {
  id: string;
  cliente_id: string;
  estado: string;
  inicio: string;
  fin: string;
  precio_centimos: number;
  duracion_minutos: number;
};

describe("reservas", () => {
  const usuarios = prepararUsuarios();

  const reservar = (db = usuarios.a.db, servicioId: number, inicio: string) =>
    db.rpc("reservar_cita", { p_servicio_id: servicioId, p_inicio: inicio });

  it("reserva con cliente, precio, duración y fin calculados en el servidor", async () => {
    const { a } = usuarios;
    const servicio = await servicioCorto(a.db);
    const { huecos } = await diaConHuecos(a.db, servicio.id, 1);
    const { data, error } = await reservar(a.db, servicio.id, huecos[0]!);
    expect(error).toBeNull();
    const cita = data as Cita;
    expect(cita.cliente_id).toBe(a.id);
    expect(cita.estado).toBe("pendiente");
    expect(cita.precio_centimos).toBe(servicio.precio_centimos);
    expect(new Date(cita.fin).getTime() - new Date(cita.inicio).getTime()).toBe(
      servicio.duracion_minutos * 60_000,
    );
    // El hueco deja de ofrecerse.
    const fecha = huecos[0]!.slice(0, 10);
    expect(await huecosDe(a.db, servicio.id, fecha)).not.toContain(new Date(huecos[0]!).getTime());
  });

  it("B no ve ni puede cancelar la cita de A", async () => {
    const { a, b } = usuarios;
    const { data: deA } = await a.db.from("citas").select("id").limit(1).single();
    const visto = await b.db.from("citas").select("id").eq("id", deA!.id);
    expect(visto.data).toEqual([]);
    esperarError(
      (await b.db.rpc("cancelar_mi_cita", { p_cita_id: deA!.id })).error,
      "cita_no_encontrada",
    );
  });

  it("A cancela su propia cita con antelación y no puede cancelarla dos veces", async () => {
    const { a } = usuarios;
    const { data: cita } = await a.db
      .from("citas")
      .select("id")
      .eq("estado", "pendiente")
      .limit(1)
      .single();
    const { data, error } = await a.db.rpc("cancelar_mi_cita", { p_cita_id: cita!.id });
    expect(error).toBeNull();
    expect((data as Cita).estado).toBe("cancelada");
    esperarError(
      (await a.db.rpc("cancelar_mi_cita", { p_cita_id: cita!.id })).error,
      "cita_no_activa",
    );
  });

  it("rechaza pasado, fuera de rejilla, fuera de horario y demasiado lejos", async () => {
    const { a } = usuarios;
    const servicio = await servicioCorto(a.db);
    const { fecha, huecos } = await diaConHuecos(a.db, servicio.id, 1);
    const hueco = huecos[0]!;

    esperarError(
      (await reservar(a.db, servicio.id, sumarMinutos(hueco, -365 * 24 * 60))).error,
      "demasiado_pronto",
    );
    esperarError(
      (await reservar(a.db, servicio.id, new Date(Date.now() + 30 * 60_000).toISOString())).error,
      "fuera_de_rejilla",
    );
    esperarError(
      (await reservar(a.db, servicio.id, sumarMinutos(hueco, 7))).error,
      "fuera_de_rejilla",
    );
    esperarError(
      (await reservar(a.db, servicio.id, `${fecha}T23:00:00+01:00`)).error,
      "fuera_de_horario",
    );
    esperarError(
      (await reservar(a.db, servicio.id, sumarMinutos(hueco, 70 * 24 * 60))).error,
      "demasiado_lejos",
    );
    esperarError((await reservar(a.db, 999_999, hueco)).error, "servicio_no_disponible");
  });

  it("rechaza reservar dentro de un cierre y deja de ofrecer esos huecos", async () => {
    const { a, admin } = usuarios;
    const servicio = await servicioCorto(a.db);
    const { fecha, huecos } = await diaConHuecos(a.db, servicio.id, 1);
    const hueco = huecos[0]!;
    const { data: cierre, error } = await admin.db
      .from("cierres")
      .insert({ inicio: hueco, fin: sumarMinutos(hueco, 60), motivo: "[prueba] cierre" })
      .select("id")
      .single();
    expect(error).toBeNull();
    try {
      esperarError((await reservar(a.db, servicio.id, hueco)).error, "cerrado");
      expect(await huecosDe(a.db, servicio.id, fecha)).not.toContain(new Date(hueco).getTime());
    } finally {
      await admin.db.from("cierres").delete().eq("id", cierre!.id);
    }
  });

  it("no permite más de 3 citas activas futuras por cliente", async () => {
    const { a, admin } = usuarios;
    await cancelarCitasActivas(admin, [a.id]);
    const servicio = await servicioCorto(a.db);
    const { huecos } = await diaConHuecos(a.db, servicio.id, 6);
    // Huecos separados para que no se solapen entre sí.
    const separados = huecos.filter((_, i) => i % 4 === 0);
    for (const hueco of separados.slice(0, 3)) {
      expect((await reservar(a.db, servicio.id, hueco)).error).toBeNull();
    }
    esperarError(
      (await reservar(a.db, servicio.id, separados[3] ?? huecos.at(-1)!)).error,
      "limite_citas",
    );
  });

  it("el límite de 3 aguanta peticiones simultáneas", async () => {
    const { a, admin } = usuarios;
    await cancelarCitasActivas(admin, [a.id]);
    const servicio = await servicioCorto(a.db);
    const { huecos } = await diaConHuecos(a.db, servicio.id, 12);
    const separados = huecos.filter((_, i) => i % 3 === 0).slice(0, 5);
    expect(separados).toHaveLength(5);
    const resultados = await Promise.all(
      separados.map((hueco) => reservar(a.db, servicio.id, hueco)),
    );
    expect(resultados.filter((r) => r.error === null)).toHaveLength(3);
    for (const fallo of resultados.filter((r) => r.error !== null)) {
      esperarError(fallo.error, "limite_citas");
    }
  });

  it("dos reservas simultáneas del mismo hueco: una entra y la otra falla", async () => {
    const { a, b, admin } = usuarios;
    await cancelarCitasActivas(admin, [a.id, b.id]);
    const servicio = await servicioCorto(a.db);
    const { huecos } = await diaConHuecos(a.db, servicio.id, 1);
    const hueco = huecos[0]!;
    const [deA, deB] = await Promise.all([
      reservar(a.db, servicio.id, hueco),
      reservar(b.db, servicio.id, hueco),
    ]);
    const exitos = [deA, deB].filter((r) => r.error === null);
    const fallos = [deA, deB].filter((r) => r.error !== null);
    expect(exitos).toHaveLength(1);
    expect(fallos).toHaveLength(1);
    esperarError(fallos[0]!.error, "hueco_ocupado");
  });

  it("no se puede cancelar en línea con menos de 24 h de antelación", async () => {
    // Las citas con menos de 24 h solo se crean si mañana hay huecos con 2 h de margen;
    // se busca el primero disponible entre ahora+2 h y ahora+24 h.
    const { a, admin } = usuarios;
    await cancelarCitasActivas(admin, [a.id]);
    const servicio = await servicioCorto(a.db);
    const limite = Date.now() + 24 * 3_600_000;
    // 5 minutos de margen sobre las 2 h mínimas: si no, el reloj puede cruzar el límite
    // entre consultar el hueco y reservarlo.
    const desde = Date.now() + (2 * 60 + 5) * 60_000;
    const candidatos: string[] = [];
    for (const dias of [0, 1]) {
      const fecha = new Date(Date.now() + dias * 86_400_000).toISOString().slice(0, 10);
      const { data } = await a.db.rpc("huecos_disponibles", {
        p_servicio_id: servicio.id,
        p_fecha: fecha,
      });
      candidatos.push(
        ...((data as string[]) ?? []).filter(
          (h) => new Date(h).getTime() > desde && new Date(h).getTime() < limite,
        ),
      );
    }
    if (candidatos.length === 0) {
      console.warn(
        "Sin huecos en las próximas 24 h: no se puede probar la cancelación tardía hoy.",
      );
      return;
    }
    const { data, error } = await reservar(a.db, servicio.id, candidatos[0]!);
    expect(error, "la reserva de menos de 24 h debería entrar").toBeNull();
    esperarError(
      (await a.db.rpc("cancelar_mi_cita", { p_cita_id: (data as Cita).id })).error,
      "cancelacion_tardia",
    );
  });
});
