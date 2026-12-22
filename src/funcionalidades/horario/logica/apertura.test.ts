import { describe, expect, it } from "vitest";
import { estadoApertura, instanteLocal, intervalosAbiertos } from "./apertura";
import { describirEstado, horarioPorDia, resumenHorario } from "./textos";

const ZONA = "Europe/Madrid";
// Horario real del salón: lunes a viernes con descanso; fin de semana cerrado.
const FRANJAS = [1, 2, 3, 4, 5].flatMap((dia) => [
  { diaSemana: dia, apertura: "09:30", cierre: "14:00" },
  { diaSemana: dia, apertura: "16:00", cierre: "20:00" },
]);
const NAVIDAD_2026 = {
  inicio: "2026-12-24T23:00:00Z", // 25-12-2026 00:00 en Madrid
  fin: "2026-12-25T23:00:00Z",
};

function estado(ahoraIso: string, cierres: { inicio: string; fin: string }[] = []) {
  const ahora = new Date(ahoraIso);
  const intervalos = intervalosAbiertos(FRANJAS, cierres, ahora, 14, ZONA);
  const e = estadoApertura(intervalos, ahora);
  return { e, texto: describirEstado(e, ahora, ZONA) };
}

describe("instanteLocal", () => {
  it("convierte la hora de Madrid a UTC, en invierno y en verano", () => {
    expect(instanteLocal(2027, 1, 11, "09:30", ZONA).toISOString()).toBe(
      "2027-01-11T08:30:00.000Z",
    );
    expect(instanteLocal(2027, 3, 29, "09:30", ZONA).toISOString()).toBe(
      "2027-03-29T07:30:00.000Z",
    );
  });
});

describe("estado de apertura", () => {
  it("abierto por la mañana: dice a qué hora cierra", () => {
    const { e, texto } = estado("2027-01-11T10:00:00+01:00"); // lunes
    expect(e).toEqual({ abierto: true, cierraA: new Date("2027-01-11T14:00:00+01:00") });
    expect(texto).toEqual({ titulo: "Abierto ahora", detalle: "Cierra a las 14:00" });
  });

  it("en el descanso de mediodía: abre hoy a las 16:00", () => {
    expect(estado("2027-01-11T15:00:00+01:00").texto.detalle).toBe("Abre hoy a las 16:00");
  });

  it("justo a la hora de cierre ya está cerrado", () => {
    expect(estado("2027-01-11T20:00:00+01:00").e.abierto).toBe(false);
  });

  it("el viernes por la noche: abre el lunes a las 9:30", () => {
    expect(estado("2027-01-15T21:00:00+01:00").texto.detalle).toBe("Abre el lunes a las 9:30");
  });

  it("de madrugada: abre hoy; la víspera por la noche: abre mañana", () => {
    expect(estado("2027-01-12T07:00:00+01:00").texto.detalle).toBe("Abre hoy a las 9:30");
    expect(estado("2027-01-11T22:00:00+01:00").texto.detalle).toBe("Abre mañana a las 9:30");
  });

  it("un festivo cierra el día entero (Navidad cae en viernes en 2026)", () => {
    const { e, texto } = estado("2026-12-25T11:00:00+01:00", [NAVIDAD_2026]);
    expect(e.abierto).toBe(false);
    expect(texto.detalle).toBe("Abre el lunes a las 9:30");
  });

  it("un cierre parcial parte la franja en dos", () => {
    const cierre = { inicio: "2027-01-11T10:00:00+01:00", fin: "2027-01-11T12:00:00+01:00" };
    expect(estado("2027-01-11T09:45:00+01:00", [cierre]).texto.detalle).toBe("Cierra a las 10:00");
    expect(estado("2027-01-11T11:00:00+01:00", [cierre]).texto.detalle).toBe(
      "Abre hoy a las 12:00",
    );
  });

  it("respeta el cambio de hora de marzo (el domingo 28 se adelanta el reloj)", () => {
    const { e } = estado("2027-03-27T12:00:00+01:00"); // sábado
    expect(e).toEqual({ abierto: false, abreA: new Date("2027-03-29T09:30:00+02:00") });
  });

  it("si no hay ninguna franja, no inventa una hora de apertura", () => {
    const ahora = new Date("2027-01-11T10:00:00+01:00");
    const e = estadoApertura(intervalosAbiertos([], [], ahora, 14, ZONA), ahora);
    expect(e).toEqual({ abierto: false, abreA: null });
  });
});

describe("textos del horario", () => {
  it("agrupa los días con el mismo horario", () => {
    expect(resumenHorario(FRANJAS)).toEqual([
      { dias: "Lunes a viernes", horas: "9:30–14:00 y 16:00–20:00" },
      { dias: "Sábado y domingo", horas: "Cerrado" },
    ]);
  });

  it("da el horario de cada día, también los cerrados", () => {
    const dias = horarioPorDia(FRANJAS);
    expect(dias).toHaveLength(7);
    expect(dias[0]).toEqual({ diaSemana: 1, nombre: "Lunes", horas: "9:30–14:00 y 16:00–20:00" });
    expect(dias[5]).toEqual({ diaSemana: 6, nombre: "Sábado", horas: "Cerrado" });
  });
});
