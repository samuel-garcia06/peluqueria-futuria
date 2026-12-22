/** «611000013» → «611 000 013»; «+34611000013» → «+34 611 000 013». Otros, tal cual. */
export function telefonoLegible(telefono: string) {
  const m = /^(\+\d{2})?(\d{3})(\d{3})(\d{3})$/.exec(telefono);
  return m ? [m[1], m[2], m[3], m[4]].filter(Boolean).join(" ") : telefono;
}

/** «1 cita», «3 citas» */
export const cuantas = (n: number, singular: string, plural = `${singular}s`) =>
  `${n} ${n === 1 ? singular : plural}`;
