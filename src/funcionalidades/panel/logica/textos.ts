/** «611000013» → «611 000 013»; «+34611000013» → «+34 611 000 013». Otros, tal cual. */
export function telefonoLegible(telefono: string) {
  const m = /^(\+\d{2})?(\d{3})(\d{3})(\d{3})$/.exec(telefono);
  return m ? [m[1], m[2], m[3], m[4]].filter(Boolean).join(" ") : telefono;
}

/** Chat de WhatsApp con ese número, o null si es un fijo español (no tienen). */
export function enlaceWhatsapp(telefono: string) {
  const internacional = telefono.startsWith("+") || telefono.startsWith("00");
  const cifras = telefono.replace(/^\+|^00/, "");
  // Sin prefijo y con 9 cifras se entiende que es de España.
  const numero = !internacional && cifras.length === 9 ? `34${cifras}` : cifras;
  return /^34[89]\d{8}$/.test(numero) ? null : `https://wa.me/${numero}`;
}

/** «1 cita», «3 citas» */
export const cuantas = (n: number, singular: string, plural = `${singular}s`) =>
  `${n} ${n === 1 ? singular : plural}`;
