import { describe, expect, it } from "vitest";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";
import { diaConHuecos, esperarDenegado, esperarError, servicioCorto } from "../soporte/utilidades";

describe("visitante sin sesión", () => {
  const visitante = crearVisitante();
  const usuarios = prepararUsuarios();

  it("lee servicios activos, horario, reglas y cierres (sin motivo)", async () => {
    const servicios = await visitante.from("servicios").select("id, activo");
    expect(servicios.error).toBeNull();
    expect(servicios.data?.length).toBeGreaterThan(0);
    expect(servicios.data?.every((servicio) => servicio.activo)).toBe(true);

    const horarios = await visitante.from("horarios").select("dia_semana, apertura, cierre");
    expect(horarios.error).toBeNull();
    expect(horarios.data?.length).toBeGreaterThan(0);

    const reglas = await visitante.rpc("reglas_reserva");
    expect(reglas.error).toBeNull();

    const cierres = await visitante.from("cierres").select("id, inicio, fin");
    expect(cierres.error).toBeNull();
    esperarDenegado((await visitante.from("cierres").select("motivo")).error);
  });

  it("consulta huecos libres, que son solo horas de inicio", async () => {
    const servicio = await servicioCorto(visitante);
    const { huecos } = await diaConHuecos(visitante, servicio.id, 1);
    expect(typeof huecos[0]).toBe("string");
    expect(Number.isNaN(new Date(huecos[0]!).getTime())).toBe(false);
  });

  it("no lee citas ni perfiles", async () => {
    esperarDenegado((await visitante.from("citas").select("id")).error);
    esperarDenegado((await visitante.from("perfiles").select("id")).error);
  });

  it("no reserva, no cancela ni cambia estados", async () => {
    const servicio = await servicioCorto(visitante);
    const { huecos } = await diaConHuecos(visitante, servicio.id, 1);
    esperarDenegado(
      (await visitante.rpc("reservar_cita", { p_servicio_id: servicio.id, p_inicio: huecos[0] }))
        .error,
    );
    const idFalso = "00000000-0000-0000-0000-000000000000";
    esperarDenegado((await visitante.rpc("cancelar_mi_cita", { p_cita_id: idFalso })).error);
    esperarDenegado(
      (await visitante.rpc("cambiar_estado_cita", { p_cita_id: idFalso, p_estado: "cancelada" }))
        .error,
    );
  });

  it("no escribe en servicios, horarios ni cierres", async () => {
    esperarDenegado(
      (
        await visitante.from("servicios").insert({
          nombre: "Intruso",
          categoria: "X",
          precio_centimos: 0,
          duracion_minutos: 15,
        })
      ).error,
    );
    esperarDenegado(
      (
        await visitante
          .from("horarios")
          .insert({ dia_semana: 1, apertura: "08:00", cierre: "09:00" })
      ).error,
    );
    esperarDenegado(
      (
        await visitante
          .from("cierres")
          .insert({ inicio: new Date().toISOString(), fin: new Date().toISOString() })
      ).error,
    );
  });

  it("no ve el motivo de los cierres ni con la función de administración", async () => {
    esperarDenegado((await visitante.rpc("cierres_con_motivo")).error);
    // Con sesión de cliente tampoco: la función comprueba que sea administradora.
    esperarError((await usuarios.a.db.rpc("cierres_con_motivo")).error, "sin_permiso");
  });
});
