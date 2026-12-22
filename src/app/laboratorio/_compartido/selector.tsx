"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import e from "./selector.module.css";

const DIRECCIONES = [
  { href: "/laboratorio/1", nombre: "Remolino" },
  { href: "/laboratorio/2", nombre: "Mosaico" },
  { href: "/laboratorio/3", nombre: "Al milímetro" },
] as const;

// Herramienta para comparar las propuestas: no forma parte de ningún diseño.
export function Selector() {
  const ruta = usePathname();
  return (
    <nav aria-label="Propuestas de diseño" className={e.selector}>
      <Link href="/laboratorio" className={e.inicio}>
        Laboratorio
      </Link>
      {DIRECCIONES.map((d, i) => (
        <Link
          key={d.href}
          href={d.href}
          aria-current={ruta === d.href ? "page" : undefined}
          title={d.nombre}
          className={e.opcion}
        >
          {i + 1}
        </Link>
      ))}
    </nav>
  );
}
