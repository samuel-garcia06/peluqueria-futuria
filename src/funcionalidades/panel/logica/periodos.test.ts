import { describe, expect, it } from "vitest";
import { diaSemanaDe, instanteEn, lunesDe } from "@/funcionalidades/citas/logica/fechas";
import { agruparPorDia, describirCierre, diasDeSemana, rangoDia, rangoSemana } from "./periodos";

const ZONA = "Europe/Madrid";

describe("fechas de la semana", () => {
  it("sabe el día de la semana y el lunes", () => {
    expect(diaSemanaDe("2027-01-11")).toBe(1); // lunes
    expect(diaSemanaDe("2027-01-17")).toBe(7); // domingo
    expect(lunesDe("2027-01-17")).toBe("2027-01-11");
    expect(lunesDe("2027-01-11")).toBe("2027-01-11");
    expect(diasDeSemana("2027-01-13")).toEqual([
      "2027-01-11",
      "2027-01-12",
      "2027-01-13",
      "2027-01-14",
      "2027-01-15",
      "2027-01-16",
      "2027-01-17",
    ]);
  });
});

describe("instantes en hora de Madrid", () => {
  it("convierte día y hora local en invierno y en verano", () => {
    expect(instanteEn("2027-01-12", "10:30", ZONA)).toBe("2027-01-12T09:30:00.000Z");
    expect(instanteEn("2027-07-12", "10:30", ZONA)).toBe("2027-07-12T08:30:00.000Z");
  });

  it("el día del cambio de hora dura 23 horas", () => {
    const { desde, hasta } = rangoDia("2027-03-28", ZONA);
    expect(desde).toBe("2027-03-27T23:00:00.000Z");
    expect(Date.parse(hasta) - Date.parse(desde)).toBe(23 * 3_600_000);
  });

  it("la semana va de lunes a lunes", () => {
    expect(rangoSemana("2027-01-14", ZONA)).toEqual({
      desde: "2027-01-10T23:00:00.000Z",
      hasta: "2027-01-17T23:00:00.000Z",
    });
  });
});

describe("agruparPorDia", () => {
  it("agrupa por el día de Madrid, no por el de UTC", () => {
    const grupos = agruparPorDia(
      [{ inicio: "2027-01-11T23:30:00Z" }, { inicio: "2027-01-12T09:00:00Z" }],
      ZONA,
    );
    expect([...grupos.keys()]).toEqual(["2027-01-12"]);
    expect(grupos.get("2027-01-12")).toHaveLength(2);
  });
});

describe("describirCierre", () => {
  it("un día entero", () => {
    const { desde, hasta } = rangoDia("2026-12-24", ZONA);
    expect(describirCierre({ inicio: desde, fin: hasta }, ZONA)).toBe(
      "Jueves, 24 de diciembre (todo el día)",
    );
  });

  it("varios días enteros", () => {
    const cierre = {
      desde: instanteEn("2027-01-04", "00:00", ZONA),
      hasta: instanteEn("2027-01-09", "00:00", ZONA),
    };
    expect(describirCierre({ inicio: cierre.desde, fin: cierre.hasta }, ZONA)).toBe(
      "Del lunes, 4 de enero al viernes, 8 de enero",
    );
  });

  it("unas horas", () => {
    const cierre = {
      inicio: instanteEn("2027-01-04", "10:00", ZONA),
      fin: instanteEn("2027-01-04", "12:30", ZONA),
    };
    expect(describirCierre(cierre, ZONA)).toBe("Lunes, 4 de enero, de 10:00 a 12:30");
  });
});
