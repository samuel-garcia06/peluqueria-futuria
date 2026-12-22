import { describe, expect, it } from "vitest";
import { MENSAJES_AUTH, mensajeErrorAuth } from "./errores-auth";

describe("mensajeErrorAuth", () => {
  it("sin error no hay mensaje", () => {
    expect(mensajeErrorAuth(null, "entrar")).toBeNull();
  });

  it("al entrar, email inexistente y contraseña mal dan el mismo texto", () => {
    expect(mensajeErrorAuth({ code: "invalid_credentials", status: 400 }, "entrar")).toBe(
      MENSAJES_AUTH.credenciales,
    );
    expect(mensajeErrorAuth({ code: "user_not_found", status: 400 }, "entrar")).toBe(
      MENSAJES_AUTH.credenciales,
    );
  });

  it("registrarse con un email ya usado se trata como un registro correcto", () => {
    expect(mensajeErrorAuth({ code: "user_already_exists", status: 422 }, "registro")).toBeNull();
    expect(mensajeErrorAuth({ code: "email_exists", status: 422 }, "registro")).toBeNull();
  });

  it("recuperar la contraseña de un email sin cuenta no lo delata", () => {
    expect(mensajeErrorAuth({ code: "user_not_found", status: 404 }, "recuperar")).toBeNull();
  });

  it("CAPTCHA, límite de intentos y contraseña débil tienen su propio mensaje", () => {
    expect(mensajeErrorAuth({ code: "captcha_failed", status: 400 }, "registro")).toBe(
      MENSAJES_AUTH.captcha,
    );
    expect(mensajeErrorAuth({ code: "over_request_rate_limit", status: 429 }, "entrar")).toBe(
      MENSAJES_AUTH.demasiados,
    );
    expect(mensajeErrorAuth({ status: 429 }, "recuperar")).toBe(MENSAJES_AUTH.demasiados);
    expect(mensajeErrorAuth({ code: "weak_password", status: 422 }, "registro")).toBe(
      MENSAJES_AUTH.debil,
    );
  });

  it("lo desconocido da un mensaje genérico sin detalles técnicos", () => {
    const texto = mensajeErrorAuth({ code: "unexpected_failure", message: "pg: boom" }, "entrar");
    expect(texto).toBe(MENSAJES_AUTH.inesperado);
    expect(texto).not.toContain("pg");
  });
});
