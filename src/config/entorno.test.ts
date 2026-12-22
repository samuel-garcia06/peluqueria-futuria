import { describe, expect, it } from "vitest";
import { ErrorEntorno, validarEntorno } from "./entorno";

const valido = {
  NEXT_PUBLIC_SUPABASE_URL: "https://abcdefgh.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_xxxxxxxx",
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
};

const mensajeDe = (fuente: Record<string, string | undefined>) => {
  try {
    validarEntorno(fuente);
  } catch (error) {
    expect(error).toBeInstanceOf(ErrorEntorno);
    return (error as Error).message;
  }
  throw new Error("Se esperaba un error de entorno");
};

describe("validarEntorno", () => {
  it("acepta una configuración completa y deja Turnstile como opcional", () => {
    expect(validarEntorno(valido).NEXT_PUBLIC_TURNSTILE_SITE_KEY).toBeUndefined();
  });

  it("acepta Turnstile vacío, como viene en .env.example", () => {
    const resultado = validarEntorno({ ...valido, NEXT_PUBLIC_TURNSTILE_SITE_KEY: "" });
    expect(resultado.NEXT_PUBLIC_TURNSTILE_SITE_KEY).toBeUndefined();
  });

  it("nombra cada variable que falta", () => {
    const mensaje = mensajeDe({});
    expect(mensaje).toContain("NEXT_PUBLIC_SUPABASE_URL: falta");
    expect(mensaje).toContain("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: falta");
    expect(mensaje).toContain("NEXT_PUBLIC_SITE_URL: falta");
    expect(mensaje).toContain(".env.local");
  });

  it("trata un valor vacío como ausente", () => {
    expect(mensajeDe({ ...valido, NEXT_PUBLIC_SITE_URL: "  " })).toContain(
      "NEXT_PUBLIC_SITE_URL: falta",
    );
  });

  it("rechaza la clave secreta con un aviso claro", () => {
    const mensaje = mensajeDe({ ...valido, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_abc" });
    expect(mensaje).toContain("clave SECRETA");
  });

  it("rechaza la clave antigua anon", () => {
    const mensaje = mensajeDe({ ...valido, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "eyJhbGciOi" });
    expect(mensaje).toContain("anon");
  });

  it("exige https salvo en localhost", () => {
    expect(
      mensajeDe({ ...valido, NEXT_PUBLIC_SUPABASE_URL: "http://abcdefgh.supabase.co" }),
    ).toContain("https://");
    expect(() =>
      validarEntorno({ ...valido, NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" }),
    ).not.toThrow();
  });

  it("rechaza texto que no es una URL", () => {
    expect(mensajeDe({ ...valido, NEXT_PUBLIC_SITE_URL: "mi web" })).toContain(
      "NEXT_PUBLIC_SITE_URL: no es una URL válida",
    );
  });
});
