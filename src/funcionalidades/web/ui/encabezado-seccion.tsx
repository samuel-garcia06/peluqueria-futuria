import type { ReactNode } from "react";

export function EncabezadoSeccion({
  id,
  titulo,
  children,
  claro = false,
}: {
  id: string;
  titulo: string;
  children?: ReactNode;
  claro?: boolean;
}) {
  return (
    <div className="al-entrar grid max-w-[34rem] gap-5">
      <h2 id={id} className={`text-seccion font-extrabold ${claro ? "text-papel" : "text-tinta"}`}>
        {titulo}
      </h2>
      {children ? (
        <div className={`text-lg ${claro ? "text-niebla" : "text-gris"}`}>{children}</div>
      ) : null}
    </div>
  );
}
