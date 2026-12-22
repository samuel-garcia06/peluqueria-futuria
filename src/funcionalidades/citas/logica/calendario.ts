// «Añadir al calendario»: archivo .ics (Apple, Outlook, Google…) y enlace directo a Google
// Calendar. Las horas van en UTC, que todos los calendarios convierten a la hora local.

export type DatosEvento = {
  id: string;
  inicio: string;
  fin: string;
  titulo: string;
  lugar: string;
  descripcion: string;
};

/** 2027-01-12T08:30:00.000Z → 20270112T083000Z */
const formatoIcs = (instante: string) =>
  new Date(instante)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

// RFC 5545: escapar barra, punto y coma, coma y saltos de línea.
const escapar = (texto: string) =>
  texto.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export function crearIcs(evento: DatosEvento, dominio: string, ahora: Date = new Date()) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Peluqueria//Citas//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${evento.id}@${dominio}`,
    `DTSTAMP:${formatoIcs(ahora.toISOString())}`,
    `DTSTART:${formatoIcs(evento.inicio)}`,
    `DTEND:${formatoIcs(evento.fin)}`,
    `SUMMARY:${escapar(evento.titulo)}`,
    `LOCATION:${escapar(evento.lugar)}`,
    `DESCRIPTION:${escapar(evento.descripcion)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:-PT2H",
    `DESCRIPTION:${escapar(evento.titulo)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function enlaceGoogleCalendar(evento: DatosEvento) {
  const parametros = new URLSearchParams({
    action: "TEMPLATE",
    text: evento.titulo,
    dates: `${formatoIcs(evento.inicio)}/${formatoIcs(evento.fin)}`,
    location: evento.lugar,
    details: evento.descripcion,
  });
  return `https://calendar.google.com/calendar/render?${parametros.toString()}`;
}
