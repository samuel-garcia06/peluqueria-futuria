import { describe, expect, it } from "vitest";
import { rutaDeVuelta, rutaInterna } from "./rutas";

describe("rutaInterna", () => {
  it("acepta rutas de la propia web con su consulta", () => {
    expect(rutaInterna("/reservar?servicio=3&dia=2027-01-12")).toBe(
      "/reservar?servicio=3&dia=2027-01-12",
    );
    expect(rutaInterna("/cuenta#datos")).toBe("/cuenta#datos");
  });

  it("rechaza destinos de otros dominios o con trucos", () => {
    for (const malo of [
      "https://otra-web.example",
      "//otra-web.example",
      "/\\otra-web.example",
      "/.//otra-web.example",
      "/a/..//otra-web.example",
      "/./\\otra-web.example",
      "/%2e//otra-web.example",
      "/\t/otra-web.example",
      "javascript:alert(1)",
      "reservar",
      "",
      null,
      undefined,
    ]) {
      expect(rutaInterna(malo, "/cuenta")).toBe("/cuenta");
    }
  });

  it("normaliza rutas con puntos sin salir de la web", () => {
    expect(rutaInterna("/a/../cuenta")).toBe("/cuenta");
  });
});

describe("rutaDeVuelta", () => {
  const origen = "https://remolino.example";
  it("acepta la dirección completa de la propia web", () => {
    expect(rutaDeVuelta("https://remolino.example/reservar", origen)).toBe("/reservar");
    expect(rutaDeVuelta("/cuenta/contrasena", origen)).toBe("/cuenta/contrasena");
  });
  it("rechaza otras webs y valores vacíos", () => {
    expect(rutaDeVuelta("https://otra-web.example/reservar", origen)).toBe("/cuenta");
    expect(rutaDeVuelta(null, origen)).toBe("/cuenta");
    expect(rutaDeVuelta("//otra-web.example", origen)).toBe("/cuenta");
    expect(rutaDeVuelta(`${origen}/.//otra-web.example`, origen)).toBe("/cuenta");
  });
});
