import { describe, expect, it } from "vitest";
import { crearVisitante, TOKEN_CAPTCHA_PRUEBA } from "../soporte/clientes";
import { enlaceDelCorreo } from "../soporte/correo";
import { entorno, esLocal } from "../soporte/entorno";

// Crea usuarios nuevos: solo contra Supabase local (los correos los atrapa Mailpit).
describe.runIf(esLocal)("registro: el disparador limpia los datos recibidos", () => {
  // Registra, confirma el email con el enlace del correo (como haría la persona) y lee el perfil.
  const registrar = async (datos: Record<string, unknown>) => {
    const db = crearVisitante();
    const email = `registro-${crypto.randomUUID()}@example.com`;
    const { data, error } = await db.auth.signUp({
      email,
      password: "Contraseña-de-prueba-1",
      options: { data: datos, captchaToken: TOKEN_CAPTCHA_PRUEBA },
    });
    expect(error).toBeNull();
    expect(data.session).toBeNull(); // sin confirmar el email no hay sesión

    const enlace = await enlaceDelCorreo(entorno.correo!, email);
    const confirmacion = await db.auth.verifyOtp({
      type: "email",
      token_hash: enlace.searchParams.get("token_hash")!,
    });
    expect(confirmacion.error).toBeNull();

    const perfil = await db
      .from("perfiles")
      .select("nombre, telefono")
      .eq("id", data.user!.id)
      .single();
    return perfil.data!;
  };

  it("guarda nombre y teléfono normalizado", async () => {
    expect(await registrar({ nombre: "  Lucía Pérez ", telefono: "600 11-22-33" })).toEqual({
      nombre: "Lucía Pérez",
      telefono: "600112233",
    });
  });

  it("recorta nombres enormes, quita caracteres de control y descarta teléfonos inválidos", async () => {
    const perfil = await registrar({
      nombre: `A\u0007B\n\t${"x".repeat(500)}`,
      telefono: "<script>",
    });
    expect(perfil.nombre.length).toBeLessThanOrEqual(80);
    expect(perfil.nombre).not.toMatch(/[\u0000-\u001f]/);
    expect(perfil.telefono).toBeNull();
  });

  it("no se bloquea si faltan datos o llegan con otro tipo", async () => {
    expect(await registrar({ nombre: 12345, telefono: { a: 1 } })).toEqual({
      nombre: "12345",
      telefono: null,
    });
    expect(await registrar({})).toEqual({ nombre: "", telefono: null });
  });
});

describe.runIf(esLocal)("registro y acceso: protecciones de Supabase Auth", () => {
  it("sin token de CAPTCHA no deja registrarse ni iniciar sesión", async () => {
    const db = crearVisitante();
    const registro = await db.auth.signUp({
      email: `sin-captcha-${crypto.randomUUID()}@example.com`,
      password: "Contraseña-de-prueba-1",
    });
    expect(registro.error?.code).toBe("captcha_failed");
    const acceso = await db.auth.signInWithPassword(entorno.clienteA);
    expect(acceso.error?.code).toBe("captcha_failed");
  });

  it("sin confirmar el email no se puede iniciar sesión", async () => {
    const db = crearVisitante();
    const credencial = {
      email: `sin-confirmar-${crypto.randomUUID()}@example.com`,
      password: "Contraseña-de-prueba-1",
    };
    await db.auth.signUp({ ...credencial, options: { captchaToken: TOKEN_CAPTCHA_PRUEBA } });
    const acceso = await db.auth.signInWithPassword({
      ...credencial,
      options: { captchaToken: TOKEN_CAPTCHA_PRUEBA },
    });
    expect(acceso.error?.code).toBe("email_not_confirmed");
  });

  it("registrarse con un email ya usado nunca da acceso a esa cuenta", async () => {
    const db = crearVisitante();
    const { data, error } = await db.auth.signUp({
      email: entorno.clienteA.email,
      password: "Otra-contraseña-1",
      options: { captchaToken: TOKEN_CAPTCHA_PRUEBA },
    });
    // Según la configuración, Supabase responde sin error o con «user_already_exists». Por
    // eso la web muestra el mismo mensaje en todos los casos (cuentas/logica/errores-auth.ts).
    expect(data.session).toBeNull();
    if (error) expect(error.code).toBe("user_already_exists");
  });
});
