// Los precios se guardan en céntimos (enteros) para evitar errores de redondeo con decimales.
const eurosExactos = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const eurosConCentimos = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function formatearPrecio(centimos: number): string {
  if (!Number.isInteger(centimos) || centimos < 0) {
    throw new RangeError("El precio debe ser un número entero de céntimos, cero o positivo");
  }
  // «28 €» en vez de «28,00 €», pero «28,50 €» cuando hay céntimos.
  const formato = centimos % 100 === 0 ? eurosExactos : eurosConCentimos;
  return formato.format(centimos / 100);
}

export function formatearDuracion(minutos: number): string {
  if (!Number.isInteger(minutos) || minutos <= 0) {
    throw new RangeError("La duración debe ser un número entero de minutos mayor que cero");
  }
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto} min`;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}

/**
 * Lo que escribe la peluquera («28», «28,5», «28,50 €») a céntimos. null si no es un precio
 * válido (negativo, más de dos decimales, letras…).
 */
export function eurosACentimos(texto: string): number | null {
  const limpio = texto.replace(/\s|€/g, "").replace(",", ".");
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(limpio)) return null;
  const [euros, decimales = ""] = limpio.split(".");
  return Number(euros) * 100 + Number(decimales.padEnd(2, "0"));
}

/** Céntimos al texto de un campo de precio: 2850 → «28,50», 2800 → «28». */
export const centimosAEuros = (centimos: number) =>
  centimos % 100 === 0
    ? String(centimos / 100)
    : `${Math.floor(centimos / 100)},${String(centimos % 100).padStart(2, "0")}`;
