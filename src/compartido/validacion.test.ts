import { describe, expect, it } from "vitest";
import {
  esquemaCambioEstado,
  esquemaFiltroCitasAdmin,
  esquemaReserva,
} from "@/funcionalidades/citas/logica/esquemas";
import { esquemaPerfil } from "@/funcionalidades/cuentas/logica/esquemas";
import { esquemaCierre, esquemaFranja } from "@/funcionalidades/horario/logica/esquemas";
import {
  esquemaActualizacionServicio,
  esquemaOrdenServicios,
  esquemaServicio,
} from "@/funcionalidades/servicios/logica/esquemas";

describe("perfil", () => {
  it("normaliza el teléfono y recorta espacios del nombre", () => {
    expect(esquemaPerfil.parse({ nombre: "  Lucía ", telefono: "+34 600-11 22 33" })).toEqual({
      nombre: "Lucía",
      telefono: "+34600112233",
    });
  });

  it.each([
    [{ nombre: "", telefono: "600112233" }, "nombre"],
    [{ nombre: "x".repeat(81), telefono: "600112233" }, "nombre"],
    [{ nombre: "Ana\u0000", telefono: "600112233" }, "nombre"],
    [{ nombre: "\u200b\u200b", telefono: "600112233" }, "nombre"],
    [{ nombre: "a\u202eb", telefono: "600112233" }, "nombre"],
    [{ nombre: "Ana", telefono: "llámame" }, "telefono"],
    [{ nombre: "Ana", telefono: "12345" }, "telefono"],
  ])("rechaza %o en %s", (entrada, campo) => {
    const resultado = esquemaPerfil.safeParse(entrada);
    expect(resultado.success).toBe(false);
    expect(resultado.error?.issues[0]?.path).toEqual([campo]);
  });
});

describe("reserva", () => {
  it("acepta fecha y hora con zona horaria y descarta campos de más", () => {
    const datos = esquemaReserva.parse({
      servicioId: "3",
      inicio: "2027-01-12T10:30:00+01:00",
      precioCentimos: 0, // un atacante intentando fijar el precio
      clienteId: "otra-persona",
    });
    expect(datos).toEqual({ servicioId: 3, inicio: "2027-01-12T10:30:00+01:00" });
  });

  it.each([
    { servicioId: 3, inicio: "2027-01-12T10:30:00" }, // sin zona: ambiguo
    { servicioId: 3, inicio: "mañana" },
    { servicioId: -1, inicio: "2027-01-12T10:30:00Z" },
    { servicioId: 1.5, inicio: "2027-01-12T10:30:00Z" },
    { servicioId: "1; drop table citas", inicio: "2027-01-12T10:30:00Z" },
  ])("rechaza %o", (entrada) => {
    expect(esquemaReserva.safeParse(entrada).success).toBe(false);
  });

  it("solo admite estados conocidos", () => {
    const citaId = "8f4b2c1e-3d5a-4b6c-9e7f-0a1b2c3d4e5f";
    expect(esquemaCambioEstado.safeParse({ citaId, estado: "confirmada" }).success).toBe(true);
    expect(esquemaCambioEstado.safeParse({ citaId, estado: "gratis" }).success).toBe(false);
    expect(esquemaCambioEstado.safeParse({ citaId: "1", estado: "confirmada" }).success).toBe(
      false,
    );
  });

  it("limita el periodo del listado de administración", () => {
    const base = { desde: "2027-01-01T00:00:00Z" };
    expect(
      esquemaFiltroCitasAdmin.safeParse({ ...base, hasta: "2027-01-08T00:00:00Z" }).success,
    ).toBe(true);
    expect(
      esquemaFiltroCitasAdmin.safeParse({ ...base, hasta: "2028-01-01T00:00:00Z" }).success,
    ).toBe(false);
    expect(
      esquemaFiltroCitasAdmin.safeParse({ ...base, hasta: "2026-12-01T00:00:00Z" }).success,
    ).toBe(false);
  });
});

describe("servicios", () => {
  const valido = { nombre: "Corte", categoria: "Corte", precioCentimos: 1600, duracionMinutos: 30 };

  it("aplica valores por defecto", () => {
    expect(esquemaServicio.parse(valido)).toMatchObject({
      descripcion: "",
      orden: 0,
      activo: true,
    });
  });

  it.each([
    { precioCentimos: -1 },
    { precioCentimos: 10.5 },
    { duracionMinutos: 7 },
    { duracionMinutos: 0 },
    { nombre: "" },
  ])("rechaza %o", (cambio) => {
    expect(esquemaServicio.safeParse({ ...valido, ...cambio }).success).toBe(false);
  });

  it("una actualización necesita algo que cambiar y el orden no admite repetidos", () => {
    expect(esquemaActualizacionServicio.safeParse({ id: 1 }).success).toBe(false);
    expect(esquemaActualizacionServicio.safeParse({ id: 1, activo: false }).success).toBe(true);
    // Editar un campo no debe rellenar los demás con valores por defecto.
    expect(esquemaActualizacionServicio.parse({ id: 1, nombre: "Corte" })).toEqual({
      id: 1,
      nombre: "Corte",
    });
    expect(esquemaOrdenServicios.safeParse({ ids: [1, 2, 1] }).success).toBe(false);
  });
});

describe("horario y cierres", () => {
  it("la franja debe abrir antes de cerrar", () => {
    expect(
      esquemaFranja.safeParse({ diaSemana: 2, apertura: "09:30", cierre: "14:00" }).success,
    ).toBe(true);
    expect(
      esquemaFranja.safeParse({ diaSemana: 2, apertura: "14:00", cierre: "09:30" }).success,
    ).toBe(false);
    expect(
      esquemaFranja.safeParse({ diaSemana: 8, apertura: "09:00", cierre: "10:00" }).success,
    ).toBe(false);
    expect(
      esquemaFranja.safeParse({ diaSemana: 2, apertura: "9:00", cierre: "10:00" }).success,
    ).toBe(false);
  });

  it("el cierre debe acabar después de empezar", () => {
    const inicio = "2027-08-01T00:00:00+02:00";
    expect(esquemaCierre.safeParse({ inicio, fin: "2027-08-15T00:00:00+02:00" }).success).toBe(
      true,
    );
    expect(esquemaCierre.safeParse({ inicio, fin: inicio }).success).toBe(false);
  });
});
