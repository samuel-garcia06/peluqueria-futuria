import { describe, expect, it } from "vitest";
import { instanteEn } from "@/funcionalidades/citas/logica/fechas";
import {
  conTramo,
  crearEscala,
  enCss,
  horasVisibles,
  jornadaDe,
  ratoLibre,
  repartir,
  tramoEnDia,
} from "./rejilla";

const ZONA = "Europe/Madrid";
const FRANJAS = [1, 2, 3, 4, 5].flatMap((diaSemana) => [
  { diaSemana, apertura: "09:30", cierre: "14:00" },
  { diaSemana, apertura: "16:00", cierre: "20:00" },
]);
const h = (hora: number, minuto = 0) => hora * 60 + minuto;
const cierre = (dia: string, a: string, diaFin: string, b: string, motivo = "") => ({
  inicio: instanteEn(dia, a, ZONA),
  fin: instanteEn(diaFin, b, ZONA),
  motivo,
});

describe("jornadaDe", () => {
  it("un día normal: dos franjas y el descanso entre ellas", () => {
    expect(jornadaDe("2027-01-12", FRANJAS, [], ZONA)).toMatchObject({
      sinHorario: false,
      cerrado: false,
      abierto: [
        { desde: h(9, 30), hasta: h(14) },
        { desde: h(16), hasta: h(20) },
      ],
      descansos: [{ desde: h(14), hasta: h(16) }],
      cierres: [],
    });
  });

  it("un festivo no es un día sin citas: está cerrado y dice por qué", () => {
    const festivo = cierre(
      "2027-01-01",
      "00:00",
      "2027-01-02",
      "00:00",
      "Festivo nacional: Año Nuevo",
    );
    expect(jornadaDe("2027-01-01", FRANJAS, [festivo], ZONA)).toMatchObject({
      sinHorario: false,
      cerrado: true,
      motivo: "Año Nuevo",
      abierto: [],
    });
    expect(jornadaDe("2027-01-04", FRANJAS, [festivo], ZONA).cerrado).toBe(false);
  });

  it("el domingo está cerrado por horario, sin motivo", () => {
    expect(jornadaDe("2027-01-17", FRANJAS, [], ZONA)).toMatchObject({
      sinHorario: true,
      cerrado: true,
      motivo: "",
    });
  });

  it("un cierre de unas horas recorta lo abierto y conserva su motivo", () => {
    const medico = cierre("2027-01-12", "12:00", "2027-01-12", "17:00", "Médico");
    expect(jornadaDe("2027-01-12", FRANJAS, [medico], ZONA)).toMatchObject({
      cerrado: false,
      abierto: [
        { desde: h(9, 30), hasta: h(12) },
        { desde: h(17), hasta: h(20) },
      ],
      cierres: [{ desde: h(12), hasta: h(17), motivo: "Médico" }],
    });
  });

  it("unas vacaciones que empiezan a media tarde y duran varios días", () => {
    const vacaciones = cierre("2027-01-12", "16:00", "2027-01-15", "00:00", "Vacaciones");
    expect(jornadaDe("2027-01-12", FRANJAS, [vacaciones], ZONA).abierto).toHaveLength(1);
    expect(jornadaDe("2027-01-13", FRANJAS, [vacaciones], ZONA)).toMatchObject({
      cerrado: true,
      motivo: "Vacaciones",
    });
    expect(jornadaDe("2027-01-15", FRANJAS, [vacaciones], ZONA).cerrado).toBe(false);
  });
});

describe("horas del reloj", () => {
  it("el día del cambio de hora, las 10:00 siguen a la altura de las 10:00", () => {
    for (const dia of ["2027-03-28", "2027-10-31"]) {
      const cita = { inicio: instanteEn(dia, "10:00", ZONA), fin: instanteEn(dia, "10:45", ZONA) };
      expect(tramoEnDia(cita, dia, ZONA)).toEqual({ desde: h(10), hasta: h(10, 45) });
    }
  });

  it("usa el día de Madrid, no el de UTC", () => {
    const cita = { inicio: "2027-01-11T23:30:00Z", fin: "2027-01-12T00:00:00Z" };
    expect(conTramo([cita], ZONA)[0]).toMatchObject({ fecha: "2027-01-12", desde: 30, hasta: 60 });
  });

  it("las horas visibles salen del horario y se amplían con citas de fuera", () => {
    expect(horasVisibles(FRANJAS, [])).toEqual({ desde: 9, hasta: 20 });
    expect(horasVisibles(FRANJAS, [{ desde: h(7, 45), hasta: h(20, 30) }])).toEqual({
      desde: 7,
      hasta: 21,
    });
    expect(horasVisibles([], [])).toEqual({ desde: 9, hasta: 20 });
  });
});

describe("crearEscala", () => {
  const visibles = { desde: 9, hasta: 20 };

  it("sin citas cortas todas las horas miden lo mismo", () => {
    const escala = crearEscala(visibles, [{ desde: h(10), hasta: h(10, 30) }]);
    expect(escala.hastaMinuto(h(20))).toEqual({ horas: 11, rem: 0 });
    expect(escala.alto({ desde: h(10), hasta: h(13) })).toEqual({ horas: 3, rem: 0 });
  });

  it("solo se estira la hora con citas de 15 minutos, y ahí miden 28 px", () => {
    const corta = { desde: h(10, 15), hasta: h(10, 30) };
    const escala = crearEscala(visibles, [corta]);
    expect(escala.alto(corta)).toEqual({ horas: 0, rem: 1.75 });
    expect(escala.hastaMinuto(h(20))).toEqual({ horas: 10, rem: 7 });
    expect(enCss(escala.hastaMinuto(h(11)))).toBe("calc(var(--hora) * 1 + 7rem)");
  });
});

describe("repartir", () => {
  const cita = (desde: number, hasta: number, cancelada = false) => ({ desde, hasta, cancelada });

  it("las que van seguidas ocupan todo el ancho", () => {
    const r = repartir([cita(h(10), h(10, 15)), cita(h(10, 15), h(10, 30))]);
    expect(r.map((c) => c.ancho)).toEqual([1, 1]);
  });

  it("una cancelada no tapa a la activa: se pone a su derecha y más estrecha", () => {
    const r = repartir([cita(h(10), h(11), true), cita(h(10), h(11))]);
    const activa = r.find((c) => !c.cancelada)!;
    const cancelada = r.find((c) => c.cancelada)!;
    expect(activa).toMatchObject({ izquierda: 0 });
    expect(activa.ancho).toBeCloseTo(2 / 3);
    expect(cancelada.izquierda).toBeCloseTo(activa.ancho);
  });

  it("nunca hay dos encima de otra", () => {
    const r = repartir([
      cita(h(9), h(12)),
      cita(h(9), h(10), true),
      cita(h(10), h(11), true),
      cita(h(9, 30), h(10, 30), true),
      cita(h(11), h(13)),
    ]);
    for (const a of r)
      for (const b of r) {
        if (a === b || a.hasta <= b.desde || b.hasta <= a.desde) continue;
        const separadas =
          a.izquierda + a.ancho <= b.izquierda + 1e-9 ||
          b.izquierda + b.ancho <= a.izquierda + 1e-9;
        expect(separadas).toBe(true);
      }
  });
});

it("ratoLibre busca sitio para un rótulo sin tapar citas", () => {
  const dia = { desde: h(9), hasta: h(20) };
  expect(ratoLibre(dia, [{ desde: h(9, 30), hasta: h(10) }], 60)?.desde).toBe(h(10));
  expect(ratoLibre(dia, [dia], 60)).toBeNull();
});
