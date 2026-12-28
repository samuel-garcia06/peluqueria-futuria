import { describe, expect, it } from "vitest";
import { crearVisitante, TOKEN_CAPTCHA_PRUEBA } from "../soporte/clientes";
import { enlaceDelCorreo } from "../soporte/correo";
import { entorno, esLocal } from "../soporte/entorno";
import { prepararUsuarios } from "../soporte/preparacion";
import { diaConHuecos, esperarError, servicioCorto } from "../soporte/utilidades";

// Fallos encontrados en la revisión de seguridad (docs/SEGURIDAD.md): que no vuelvan.
describe("abuso", () => {
  const u = prepararUsuarios();

  it.each([
    ["-infinity", "infinity"],
    ["infinity", "infinity"],
    ["-infinity", "2027-01-31"],
    ["1900-01-01", "infinity"],
  ])("dias_con_huecos(%s, %s) responde enseguida y con un rango corto", async (desde, hasta) => {
    const db = crearVisitante();
    const servicio = await servicioCorto(db);
    const inicio = Date.now();
    const { data, error } = await db.rpc("dias_con_huecos", {
      p_servicio_id: servicio.id,
      p_desde: desde,
      p_hasta: hasta,
    });
    expect(error).toBeNull();
    expect((data as string[]).length).toBeLessThanOrEqual(63);
    // Antes agotaba los 3 s que la base de datos deja a cada consulta de un visitante.
    expect(Date.now() - inicio).toBeLessThan(2_000);
  });

  it("un cliente no puede vaciar su contacto ni usar un nombre invisible", async () => {
    const cambiar = (cambio: object) =>
      u.a.db.from("perfiles").update(cambio).eq("id", u.a.id).select("nombre, telefono");
    esperarError((await cambiar({ telefono: null })).error, "datos_no_validos");
    esperarError((await cambiar({ nombre: "" })).error, "datos_no_validos");
    for (const nombre of ["\u200b\u200b", "Ana\u202e"]) {
      expect((await cambiar({ nombre })).error?.code).toBe("23514");
    }
  });

  // Con un usuario nuevo y solo en local: el límite cuenta las citas de las últimas 24 horas.
  it.runIf(esLocal)("reservar y cancelar en bucle se corta a las 10 en un día", async () => {
    const db = crearVisitante();
    const email = `bucle-${crypto.randomUUID()}@example.com`;
    await db.auth.signUp({
      email,
      password: "Contraseña-de-prueba-1",
      options: {
        data: { nombre: "Bucle\u200b", telefono: "600000009" },
        captchaToken: TOKEN_CAPTCHA_PRUEBA,
      },
    });
    const enlace = await enlaceDelCorreo(entorno.correo!, email);
    const { error } = await db.auth.verifyOtp({
      type: "email",
      token_hash: enlace.searchParams.get("token_hash")!,
    });
    expect(error).toBeNull();
    // El registro limpia los caracteres invisibles en vez de fallar.
    expect((await db.from("perfiles").select("nombre").single()).data).toEqual({ nombre: "Bucle" });

    const servicio = await servicioCorto(db);
    const { huecos } = await diaConHuecos(db, servicio.id, 1);
    const reservar = () =>
      db.rpc("reservar_cita", { p_servicio_id: servicio.id, p_inicio: huecos[0]! });
    for (let i = 0; i < 10; i++) {
      const reserva = await reservar();
      expect(reserva.error).toBeNull();
      const { id } = reserva.data as { id: string };
      expect((await db.rpc("cancelar_mi_cita", { p_cita_id: id })).error).toBeNull();
    }
    esperarError((await reservar()).error, "demasiadas_reservas");
  });

  it.runIf(esLocal)("no se aceptan contraseñas de menos de 10 caracteres", async () => {
    const { error } = await crearVisitante().auth.signUp({
      email: `corta-${crypto.randomUUID()}@example.com`,
      password: "12345678",
      options: { captchaToken: TOKEN_CAPTCHA_PRUEBA },
    });
    expect(error?.code).toBe("weak_password");
  });
});
