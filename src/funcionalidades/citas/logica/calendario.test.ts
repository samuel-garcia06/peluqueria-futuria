import { describe, expect, it } from "vitest";
import { crearIcs, enlaceGoogleCalendar, type DatosEvento } from "./calendario";

const evento: DatosEvento = {
  id: "0b7c6d1e-1111-4222-8333-944455556666",
  inicio: "2027-01-12T08:30:00Z",
  fin: "2027-01-12T09:15:00Z",
  titulo: "Corte y peinado mujer, en Remolino Peluquería",
  lugar: "Calle de Sueca 21, 46006 Valencia",
  descripcion: "Pendiente de confirmar.\nTeléfono: 600 000 000",
};

describe("añadir al calendario", () => {
  it("crea un .ics válido con horas en UTC y textos escapados", () => {
    const ics = crearIcs(evento, "remolino.example", new Date("2027-01-01T10:00:00Z"));
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART:20270112T083000Z\r\n");
    expect(ics).toContain("DTEND:20270112T091500Z\r\n");
    expect(ics).toContain(`UID:${evento.id}@remolino.example`);
    expect(ics).toContain("SUMMARY:Corte y peinado mujer\\, en Remolino Peluquería");
    expect(ics).toContain("DESCRIPTION:Pendiente de confirmar.\\nTeléfono: 600 000 000");
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
  });

  it("el enlace de Google Calendar lleva fechas y lugar", () => {
    const url = new URL(enlaceGoogleCalendar(evento));
    expect(url.hostname).toBe("calendar.google.com");
    expect(url.searchParams.get("dates")).toBe("20270112T083000Z/20270112T091500Z");
    expect(url.searchParams.get("location")).toBe(evento.lugar);
  });
});
