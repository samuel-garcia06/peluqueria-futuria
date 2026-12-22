import { describe, expect, it } from "vitest";
import { crearVisitante } from "../soporte/clientes";
import { esLocal } from "../soporte/entorno";

// Crea usuarios nuevos: solo contra Supabase local (no envía correos ni deja cuentas reales).
describe.runIf(esLocal)("registro: el disparador limpia los datos recibidos", () => {
  const registrar = async (datos: Record<string, unknown>) => {
    const db = crearVisitante();
    const email = `registro-${crypto.randomUUID()}@example.com`;
    const { data, error } = await db.auth.signUp({
      email,
      password: "Contraseña-de-prueba-1",
      options: { data: datos },
    });
    expect(error).toBeNull();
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
