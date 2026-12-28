import { describe, expect, it } from "vitest";
import {
  deReloj,
  enReloj,
  horasDeInicio,
  libreDesde,
  minutoEnAltura,
  ratosLibres,
} from "./apuntar";
import { crearEscala } from "./rejilla";

const t = (desde: string, hasta: string) => ({ desde: deReloj(desde)!, hasta: deReloj(hasta)! });
const abierto = [t("9:30", "14:00"), t("16:00", "20:00")];

describe("ratosLibres", () => {
  it("quita las citas y lo que ya ha pasado, redondeando al siguiente cuarto", () => {
    expect(ratosLibres(abierto, [t("10:00", "11:15")], deReloj("9:37")!)).toEqual([
      t("9:45", "10:00"),
      t("11:15", "14:00"),
      t("16:00", "20:00"),
    ]);
  });
  it("un día lleno o ya pasado no tiene nada", () => {
    expect(ratosLibres(abierto, [t("9:30", "20:00")])).toEqual([]);
    expect(ratosLibres(abierto, [], 1440)).toEqual([]);
  });
  it("un resto de menos de 15 minutos no cuenta", () => {
    expect(ratosLibres([t("9:30", "10:00")], [t("9:30", "9:50")])).toEqual([]);
  });
});

describe("horasDeInicio y libreDesde", () => {
  it("solo ofrece horas en las que el servicio cabe entero", () => {
    expect(horasDeInicio([t("9:30", "10:30")], 45).map(enReloj)).toEqual(["9:30", "9:45"]);
    expect(horasDeInicio([t("9:30", "10:00")], 45)).toEqual([]);
    expect(libreDesde([t("9:30", "10:30")], deReloj("10:00")!)).toBe(30);
    expect(libreDesde([t("9:30", "10:30")], deReloj("11:00")!)).toBe(0);
  });
});

describe("minutoEnAltura", () => {
  const limites = t("9:00", "12:00");
  it("con horas iguales reparte la altura en cuartos", () => {
    const escala = crearEscala({ desde: 9, hasta: 12 }, []);
    const minuto = (y: number) => enReloj(minutoEnAltura(escala, limites, y, 300, 16));
    expect([minuto(0), minuto(24), minuto(26), minuto(130), minuto(299), minuto(400)]).toEqual([
      "9:00",
      "9:00",
      "9:15",
      "10:15",
      "11:45",
      "11:45",
    ]);
  });
  it("tiene en cuenta las horas estiradas por citas cortas", () => {
    // La primera hora mide 7 rem (112 px); las otras dos, 100 px cada una.
    const escala = crearEscala({ desde: 9, hasta: 12 }, [t("9:00", "9:15")]);
    const minuto = (y: number) => enReloj(minutoEnAltura(escala, limites, y, 312, 16));
    expect([minuto(27), minuto(29), minuto(113), minuto(213)]).toEqual([
      "9:00",
      "9:15",
      "10:00",
      "11:00",
    ]);
  });
});

it("deReloj no admite horas inventadas", () => {
  expect([deReloj("24:00"), deReloj("9:75"), deReloj("x"), deReloj(undefined)]).toEqual([
    null,
    null,
    null,
    null,
  ]);
});
