import { describe, expect, it } from "vitest";
import { cuantas, enlaceWhatsapp, telefonoLegible } from "./textos";

describe("telefonoLegible", () => {
  it.each([
    ["611000013", "611 000 013"],
    ["+34611000013", "+34 611 000 013"],
    ["0049301234567", "0049301234567"],
  ])("%s → %s", (entrada, salida) => expect(telefonoLegible(entrada)).toBe(salida));
});

describe("cuantas", () => {
  it("usa singular y plural", () => {
    expect(cuantas(1, "cita")).toBe("1 cita");
    expect(cuantas(0, "cita")).toBe("0 citas");
  });
});

describe("enlaceWhatsapp", () => {
  it.each([
    ["611000013", "https://wa.me/34611000013"],
    ["+34711000013", "https://wa.me/34711000013"],
    ["0033612345678", "https://wa.me/33612345678"],
    ["960000013", null],
    ["+34860000013", null],
  ])("%s → %s", (entrada, salida) => expect(enlaceWhatsapp(entrada)).toBe(salida));
});
