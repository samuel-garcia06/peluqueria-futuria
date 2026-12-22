// Genera los mechones del remolino: espirales logarítmicas que convergen en el centro,
// como el pelo visto desde arriba en la coronilla. Determinista (semilla fija) para que
// el servidor y el navegador pinten exactamente lo mismo.

export type Mechon = { d: string; ancho: number; tono: "tinta" | "tinta-suave" | "hielo" };

const CENTRO = 500;
const RADIO_OJO = 92;
const RADIO_MAX = 560;

function generador(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const redondear = (n: number) => Math.round(n * 10) / 10;

// Curva suave que pasa por todos los puntos (Catmull-Rom convertida a Bézier).
function curva(puntos: [number, number][]) {
  const [primero] = puntos;
  if (!primero) return "";
  let d = `M${redondear(primero[0])} ${redondear(primero[1])}`;
  for (let i = 0; i < puntos.length - 1; i++) {
    const p0 = puntos[i - 1] ?? puntos[i]!;
    const p1 = puntos[i]!;
    const p2 = puntos[i + 1]!;
    const p3 = puntos[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${redondear(c1[0]!)} ${redondear(c1[1]!)} ${redondear(c2[0]!)} ${redondear(c2[1]!)} ${redondear(p2[0])} ${redondear(p2[1])}`;
  }
  return d;
}

export function trazarRemolino(cantidad = 84): Mechon[] {
  const azar = generador(11);
  const mechones: Mechon[] = [];
  for (let i = 0; i < cantidad; i++) {
    const fase = (i / cantidad) * Math.PI * 2 + azar() * 0.12;
    const cierre = 0.34 + azar() * 0.08;
    const inicio = RADIO_MAX * (0.62 + azar() * 0.38);
    // Unos llegan hasta el centro y otros se quedan antes, como el pelo de verdad.
    const fin = azar() < 0.65 ? RADIO_OJO * (0.9 + azar() * 0.3) : RADIO_OJO + 60 + azar() * 160;
    const ondulacion = 0.012 + azar() * 0.02;
    const puntos: [number, number][] = [];
    for (let t = 0; t < 12; t += 0.26) {
      const r = inicio * Math.exp(-cierre * t) * (1 + ondulacion * Math.sin(t * 3 + fase * 5));
      if (r < fin) break;
      const angulo = fase + t;
      puntos.push([CENTRO + r * Math.cos(angulo), CENTRO + r * Math.sin(angulo)]);
    }
    const tono = azar();
    mechones.push({
      d: curva(puntos),
      ancho: redondear(0.8 + azar() * 1.9),
      tono: tono < 0.58 ? "tinta" : tono < 0.88 ? "tinta-suave" : "hielo",
    });
  }
  return mechones;
}
