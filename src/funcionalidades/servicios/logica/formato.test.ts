import { describe, expect, it } from "vitest";
import { centimosAEuros, eurosACentimos, formatearDuracion, formatearPrecio } from "./formato";

// Intl usa un espacio duro antes del símbolo €; se normaliza para comparar.
const normal = (texto: string) => texto.replace(/\s/g, " ");

describe("formatearPrecio", () => {
  it("muestra euros sin decimales cuando son exactos", () => {
    expect(normal(formatearPrecio(2800))).toBe("28 €");
  });

  it("muestra los céntimos cuando los hay", () => {
    expect(normal(formatearPrecio(2850))).toBe("28,50 €");
  });

  it("sigue la norma española de miles (sin punto en cifras de 4 dígitos)", () => {
    expect(normal(formatearPrecio(120000))).toBe("1200 €");
    expect(normal(formatearPrecio(1500000))).toBe("15.000 €");
  });

  it("rechaza céntimos no enteros o negativos", () => {
    expect(() => formatearPrecio(10.5)).toThrow(RangeError);
    expect(() => formatearPrecio(-100)).toThrow(RangeError);
  });
});

describe("formatearDuracion", () => {
  it.each([
    [15, "15 min"],
    [60, "1 h"],
    [90, "1 h 30 min"],
    [180, "3 h"],
  ])("%i minutos → %s", (minutos, esperado) => {
    expect(formatearDuracion(minutos)).toBe(esperado);
  });

  it("rechaza duraciones vacías o con decimales", () => {
    expect(() => formatearDuracion(0)).toThrow(RangeError);
    expect(() => formatearDuracion(12.5)).toThrow(RangeError);
  });
});

describe("eurosACentimos", () => {
  it.each([
    ["28", 2800],
    ["28,5", 2850],
    ["28,50", 2850],
    ["28.05", 2805],
    [" 120 € ", 12000],
    ["0", 0],
  ])("«%s» → %i", (texto, esperado) => {
    expect(eurosACentimos(texto)).toBe(esperado);
  });

  it.each(["", "-5", "28,555", "veinte", "1e3", "28,", "123456"])("rechaza «%s»", (texto) => {
    expect(eurosACentimos(texto)).toBeNull();
  });
});

describe("centimosAEuros", () => {
  it("vuelve al texto del campo", () => {
    expect(centimosAEuros(2800)).toBe("28");
    expect(centimosAEuros(2850)).toBe("28,50");
    expect(centimosAEuros(2805)).toBe("28,05");
  });
});
