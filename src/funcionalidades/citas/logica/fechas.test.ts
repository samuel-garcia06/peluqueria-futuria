import { describe, expect, it } from "vitest";
import {
  agruparHuecos,
  casillasDelMes,
  cuandoNosVemos,
  diaLargo,
  diaYHora,
  fechaDe,
  hoyEn,
  horaEn,
  nombreMes,
  sumarDias,
  sumarMeses,
  ultimoDiaDelMes,
} from "./fechas";

const MADRID = "Europe/Madrid";

describe("fechas de la reserva", () => {
  it("el día de hoy es el de Madrid, no el de UTC", () => {
    // 23:30 UTC del 31 de diciembre = 00:30 del 1 de enero en Madrid.
    expect(hoyEn(MADRID, new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
    expect(fechaDe("2027-03-28T22:30:00Z", MADRID)).toBe("2027-03-29"); // ya en horario de verano
  });

  it("suma días y meses cruzando años y cambios de hora", () => {
    expect(sumarDias("2026-12-30", 3)).toBe("2027-01-02");
    expect(sumarDias("2027-03-27", 1)).toBe("2027-03-28");
    expect(sumarMeses("2026-12", 1)).toBe("2027-01");
    expect(sumarMeses("2027-01", -1)).toBe("2026-12");
    expect(ultimoDiaDelMes("2028-02")).toBe("2028-02-29");
  });

  it("la cuadrícula del mes empieza en lunes", () => {
    // El 1 de enero de 2027 es viernes: cuatro casillas vacías delante.
    const casillas = casillasDelMes("2027-01");
    expect(casillas.slice(0, 5)).toEqual([null, null, null, null, "2027-01-01"]);
    expect(casillas.at(-1)).toBe("2027-01-31");
  });

  it("textos en español", () => {
    expect(nombreMes("2027-01")).toBe("enero de 2027");
    expect(diaLargo("2027-01-12")).toBe("martes, 12 de enero");
    expect(horaEn("2027-01-12T08:30:00Z", MADRID)).toBe("9:30");
    expect(horaEn("2027-07-12T07:30:00Z", MADRID)).toBe("9:30");
    expect(diaYHora("2027-01-12T15:00:00Z", MADRID)).toBe("martes, 12 de enero, a las 16:00");
  });

  it("dice cuándo nos vemos: hoy, mañana, el día de la semana o con número si queda lejos", () => {
    expect(cuandoNosVemos("2026-12-31", "2026-12-31")).toBe("hoy");
    expect(cuandoNosVemos("2027-01-01", "2026-12-31")).toBe("mañana");
    expect(cuandoNosVemos("2027-01-06", "2026-12-31")).toBe("el miércoles");
    expect(cuandoNosVemos("2027-01-07", "2026-12-31")).toBe("el jueves 7");
  });

  it("agrupa las horas en mañana y tarde", () => {
    const grupos = agruparHuecos(
      ["2027-01-12T08:30:00Z", "2027-01-12T12:30:00Z", "2027-01-12T15:00:00Z"],
      MADRID,
    );
    expect(grupos.manana.map((h) => h.hora)).toEqual(["9:30", "13:30"]);
    expect(grupos.tarde.map((h) => h.hora)).toEqual(["16:00"]);
  });
});
