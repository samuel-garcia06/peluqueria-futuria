import { describe, expect, it } from "vitest";
import { sePuedeCancelar, textoMargen } from "./estados";

describe("estados de cita", () => {
  const ahora = Date.parse("2027-01-10T10:00:00Z");
  it("se puede cancelar con más de 24 h de margen, no con menos", () => {
    const dentroDe = (horas: number) => new Date(ahora + horas * 3_600_000).toISOString();
    expect(sePuedeCancelar({ estado: "pendiente", inicio: dentroDe(25) }, 1440, ahora)).toBe(true);
    expect(sePuedeCancelar({ estado: "confirmada", inicio: dentroDe(23) }, 1440, ahora)).toBe(
      false,
    );
    expect(sePuedeCancelar({ estado: "cancelada", inicio: dentroDe(48) }, 1440, ahora)).toBe(false);
  });
  it("describe el margen", () => {
    expect(textoMargen(1440)).toBe("24 horas");
    expect(textoMargen(60)).toBe("1 hora");
    expect(textoMargen(90)).toBe("90 minutos");
  });
});
