import Link from "next/link";

const PROPUESTAS = [
  {
    href: "/laboratorio/1",
    nombre: "1. Remolino",
    idea: "El pelo tiene dirección: el remolino de la coronilla se convierte en un campo de mechones que gira hacia el botón de reservar.",
  },
  {
    href: "/laboratorio/2",
    nombre: "2. Mosaico",
    idea: "Peluquería de barrio con el color de Ruzafa: un suelo de baldosas en el que falta una pieza, y esa pieza es tu cita.",
  },
  {
    href: "/laboratorio/3",
    nombre: "3. Al milímetro",
    idea: "Cercanos en el trato y precisos en la tijera: una foto de trabajo con el plan de corte dibujado encima a rotulador.",
  },
] as const;

export default function Laboratorio() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 font-sans">
      <h1 className="text-3xl font-semibold tracking-tight">Tres direcciones visuales</h1>
      <p className="mt-3 text-neutral-600">
        Cada una es el hero real de la portada. Ábrelas en el móvil y en el ordenador.
      </p>
      <ul className="mt-10 space-y-6">
        {PROPUESTAS.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className="text-xl font-medium underline underline-offset-4">
              {p.nombre}
            </Link>
            <p className="mt-1 text-neutral-700">{p.idea}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
