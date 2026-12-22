import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { MENSAJES } from "./mensajes";
import { falloBaseDatos, falloValidacion } from "./resultado";

describe("falloBaseDatos", () => {
  afterEach(() => vi.restoreAllMocks());

  it("traduce los códigos de negocio de la base de datos a un mensaje en español", () => {
    expect(falloBaseDatos("reservar_cita", { code: "P0001", message: "hueco_ocupado" })).toEqual({
      ok: false,
      codigo: "hueco_ocupado",
      mensaje: "Ese hueco se acaba de ocupar, elige otro.",
    });
  });

  it("traduce errores de Postgres conocidos", () => {
    expect(falloBaseDatos("x", { code: "42501", message: "permission denied" }).codigo).toBe(
      "sin_permiso",
    );
    expect(falloBaseDatos("x", { code: "23514", message: "violates check" }).codigo).toBe(
      "datos_no_validos",
    );
    expect(falloBaseDatos("x", { code: "23P01", message: "exclusion" }).codigo).toBe(
      "franja_solapada",
    );
  });

  it("ante lo inesperado da un mensaje genérico y registra solo códigos, sin datos personales", () => {
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = {
      code: "XX000",
      message: "fallo interno",
      details: "Failing row contains (Lucía, 600112233, lucia@example.com)",
    };
    const resultado = falloBaseDatos("actualizar_perfil", error);
    expect(resultado).toMatchObject({
      codigo: "error_inesperado",
      mensaje: MENSAJES.error_inesperado,
    });
    expect(resultado.mensaje).not.toContain("fallo interno");
    const linea = String(registro.mock.calls[0]?.[0]);
    expect(JSON.parse(linea)).toEqual({
      nivel: "error",
      operacion: "actualizar_perfil",
      codigo: "XX000",
      mensaje: "fallo interno",
    });
    expect(linea).not.toMatch(/Lucía|600112233|example\.com/);
  });

  it("no registra los errores esperados (no son fallos de la web)", () => {
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    falloBaseDatos("reservar_cita", { message: "limite_citas" });
    expect(registro).not.toHaveBeenCalled();
  });
});

describe("falloValidacion", () => {
  it("devuelve los errores por campo para el formulario", () => {
    const esquema = z.object({ nombre: z.string().min(1, "Escribe tu nombre.") });
    const { error } = esquema.safeParse({ nombre: "" });
    expect(falloValidacion(error!)).toEqual({
      ok: false,
      codigo: "datos_no_validos",
      mensaje: MENSAJES.datos_no_validos,
      campos: { nombre: ["Escribe tu nombre."] },
    });
  });
});
