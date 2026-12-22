import { describe, expect, it } from "vitest";
import { cuantas, telefonoLegible } from "./textos";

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
