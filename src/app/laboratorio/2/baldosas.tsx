// Motivos de baldosa inspirados en el mosaico hidráulico de las casas valencianas.
// Cada uno se dibuja en 100 × 100 y se puede girar en pasos de 90°.

export type Motivo =
  "cuarto" | "media" | "diagonal" | "rombo" | "circulo" | "arco" | "rayas" | "liso";
export type Tono = "verde" | "rosa" | "amarillo" | "anil" | "cal";

export type Baldosa = { motivo: Motivo; fondo: Tono; figura: Tono; giro?: 0 | 90 | 180 | 270 };

function Figura({ motivo }: { motivo: Motivo }) {
  switch (motivo) {
    case "cuarto":
      return <path d="M0 0H100A100 100 0 0 1 0 100Z" />;
    case "media":
      return <path d="M0 100A50 50 0 0 1 100 100Z" />;
    case "diagonal":
      return <path d="M0 0H100L0 100Z" />;
    case "rombo":
      return <path d="M50 6 94 50 50 94 6 50Z" />;
    case "circulo":
      return <circle cx="50" cy="50" r="31" />;
    case "arco":
      return <path d="M50 0H100A100 100 0 0 1 0 100V50A50 50 0 0 0 50 0Z" />;
    case "rayas":
      return <path d="M0 14H100V30H0ZM0 42H100V58H0ZM0 70H100V86H0Z" />;
    case "liso":
      return null;
  }
}

export function DibujoBaldosa({ motivo, fondo, figura, giro = 0 }: Baldosa) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false" aria-hidden="true">
      <rect width="100" height="100" fill={`var(--${fondo})`} />
      <g fill={`var(--${figura})`} transform={`rotate(${giro} 50 50)`}>
        <Figura motivo={motivo} />
      </g>
    </svg>
  );
}

// Orden pensado para que no se junten dos iguales. Las 8 primeras se ven también en móvil.
export const BALDOSAS: Baldosa[] = [
  { motivo: "cuarto", fondo: "rosa", figura: "verde" },
  { motivo: "liso", fondo: "amarillo", figura: "amarillo" },
  { motivo: "rombo", fondo: "rosa", figura: "anil" },
  { motivo: "diagonal", fondo: "verde", figura: "rosa", giro: 90 },
  { motivo: "circulo", fondo: "verde", figura: "cal" },
  { motivo: "arco", fondo: "anil", figura: "amarillo", giro: 180 },
  { motivo: "liso", fondo: "rosa", figura: "rosa" },
  { motivo: "media", fondo: "amarillo", figura: "verde" },
  { motivo: "cuarto", fondo: "amarillo", figura: "anil", giro: 270 },
  { motivo: "liso", fondo: "verde", figura: "verde" },
  { motivo: "rombo", fondo: "verde", figura: "rosa" },
  { motivo: "diagonal", fondo: "anil", figura: "amarillo", giro: 180 },
  { motivo: "rayas", fondo: "amarillo", figura: "verde" },
  { motivo: "circulo", fondo: "rosa", figura: "anil" },
  { motivo: "liso", fondo: "anil", figura: "anil" },
  { motivo: "cuarto", fondo: "amarillo", figura: "rosa", giro: 90 },
];
