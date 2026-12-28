import { describe, expect, it } from "vitest";
import {
  dentroDe,
  diasDeVista,
  leerConsulta,
  moverFecha,
  rutaDesdeCitas,
  rutaPanel,
  tituloDe,
} from "./vista";

const HOY = "2026-12-28";

describe("la dirección", () => {
  it("sin nada: la semana de hoy", () => {
    expect(leerConsulta({}, HOY)).toMatchObject({ vista: "semana", fecha: HOY, canceladas: false });
  });

  it("ignora lo que no vale", () => {
    const c = leerConsulta(
      { vista: "año", fecha: "9999-12-31", estado: "x", cita: "1", atras: "99", q: "  " },
      HOY,
    );
    expect(c).toEqual({
      vista: "semana",
      fecha: HOY,
      estado: undefined,
      canceladas: false,
      busqueda: undefined,
      atras: 1,
      cita: undefined,
      apuntar: false,
      hora: undefined,
    });
    expect(leerConsulta({ fecha: "2027-02-30" }, HOY).fecha).toBe(HOY);
  });

  it("ida y vuelta", () => {
    const c = {
      vista: "mes",
      fecha: "2027-01-05",
      estado: "pendiente",
      canceladas: true,
      busqueda: "Núñez & hija",
      atras: 2,
      cita: "3f2504e0-4f89-41d3-9a0c-0305e82c3301",
      apuntar: false,
      hora: undefined,
    } as const;
    const url = new URL(rutaPanel(c), "http://x");
    expect(leerConsulta(Object.fromEntries(url.searchParams), HOY)).toEqual(c);
    expect(rutaPanel({})).toBe("/admin");
  });

  it("apuntar una cita: día y hora en la dirección; una cita abierta manda", () => {
    const p = { vista: "dia", fecha: "2027-01-05", apuntar: "1", hora: "9:30" };
    const c = leerConsulta(p, HOY);
    expect(c).toMatchObject({ apuntar: true, hora: "9:30" });
    expect(rutaPanel(c)).toBe("/admin?vista=dia&fecha=2027-01-05&apuntar=1&hora=9%3A30");
    expect(leerConsulta({ ...p, hora: "25:00" }, HOY).hora).toBeUndefined();
    expect(leerConsulta({ ...p, vista: "mes" }, HOY).apuntar).toBe(false);
    expect(leerConsulta({ ...p, cita: "3f2504e0-4f89-41d3-9a0c-0305e82c3301" }, HOY).apuntar).toBe(
      false,
    );
  });

  it("los enlaces de la pantalla antigua llevan al mismo sitio", () => {
    expect(rutaDesdeCitas({}, HOY)).toBe("/admin?vista=dia&fecha=2026-12-28");
    expect(rutaDesdeCitas({ vista: "semana", fecha: "2027-01-05" }, HOY)).toBe(
      "/admin?vista=semana&fecha=2027-01-05",
    );
    expect(
      rutaDesdeCitas({ vista: "lista", desde: "2027-01-05", q: "ana", estado: "cancelada" }, HOY),
    ).toBe("/admin?vista=semana&fecha=2027-01-05&estado=cancelada&q=ana");
  });
});

describe("periodos", () => {
  it("días que se dibujan", () => {
    expect(diasDeVista({ vista: "semana", fecha: "2027-01-03" })).toEqual({
      primero: "2026-12-28",
      cuantos: 7,
    });
    expect(diasDeVista({ vista: "mes", fecha: "2027-02-10" })).toEqual({
      primero: "2027-02-01",
      cuantos: 28,
    });
  });

  it("anterior y siguiente, también al cambiar de año", () => {
    expect(moverFecha({ vista: "dia", fecha: "2026-12-31" }, 1)).toBe("2027-01-01");
    expect(moverFecha({ vista: "semana", fecha: "2027-01-01" }, 1)).toBe("2027-01-04");
    expect(moverFecha({ vista: "mes", fecha: "2027-01-31" }, 1)).toBe("2027-02-01");
    expect(moverFecha({ vista: "mes", fecha: "2027-01-31" }, -1)).toBe("2026-12-01");
  });

  it.each([
    ["semana", "2026-12-28", "28 de diciembre a 3 de enero"],
    ["semana", "2026-12-16", "14 a 20 de diciembre"],
    ["semana", "2027-01-12", "11 a 17 de enero de 2027"],
    ["dia", "2026-12-29", "Martes, 29 de diciembre"],
    ["dia", "2027-01-01", "Viernes, 1 de enero de 2027"],
    ["mes", "2026-12-29", "Diciembre de 2026"],
  ] as const)("título de %s %s", (vista, fecha, titulo) => {
    expect(tituloDe({ vista, fecha }, HOY)).toBe(titulo);
  });
});

it("cuánto falta para la próxima", () => {
  const ahora = Date.parse("2026-12-28T10:00:00Z");
  expect(dentroDe("2026-12-28T10:00:00Z", ahora)).toBe("ahora");
  expect(dentroDe("2026-12-28T10:10:00Z", ahora)).toBe("en 10 minutos");
  expect(dentroDe("2026-12-28T11:00:00Z", ahora)).toBe("en 1 h");
  expect(dentroDe("2026-12-28T11:20:00Z", ahora)).toBe("en 1 h 20 min");
});
