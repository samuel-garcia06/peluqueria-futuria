import { useId, type InputHTMLAttributes } from "react";
import { IconoAlerta } from "./iconos";
import { unir } from "./unir";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  etiqueta: string;
  /** Texto de ayuda bajo el campo (formato esperado, para qué se usa…). */
  ayuda?: string;
  /** Mensaje de error del servidor o de la validación; marca el campo como inválido. */
  error?: string;
};

/** Aspecto común de todo lo que se rellena: input, select y textarea. */
export const estilosCaja = (conError = false) =>
  unir(
    "min-h-13 w-full rounded-control border-[1.5px] bg-papel px-3.5 text-[1.0625rem] text-tinta",
    "transition-[border-color,box-shadow] duration-(--media)",
    "placeholder:text-gris/80 hover:border-tinta",
    "focus-visible:border-grafito focus-visible:ring-3 focus-visible:ring-grafito/20 focus-visible:outline-none",
    "disabled:cursor-not-allowed disabled:bg-humo disabled:text-gris disabled:hover:border-apagado",
    conError ? "border-error ring-3 ring-error/15" : "border-apagado",
  );

// Campo de formulario accesible: etiqueta siempre visible, ayuda y error enlazados con
// aria-describedby, y error anunciado con texto e icono (no solo con color).
export function Campo({ etiqueta, ayuda, error, className, required, ...resto }: Props) {
  const id = useId();
  const idAyuda = ayuda ? `${id}-ayuda` : undefined;
  const idError = error ? `${id}-error` : undefined;
  return (
    <div className={unir("grid content-start gap-1.5", className)}>
      <label htmlFor={id} className="font-semibold">
        {etiqueta}
        {required ? null : <span className="font-normal text-gris"> (opcional)</span>}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={unir(idAyuda, idError) || undefined}
        className={estilosCaja(!!error)}
        {...resto}
      />
      {ayuda ? (
        <p id={idAyuda} className="text-sm text-gris">
          {ayuda}
        </p>
      ) : null}
      {error ? (
        <p id={idError} className="flex items-start gap-1.5 text-sm font-semibold text-error">
          <IconoAlerta width={18} height={18} className="mt-px shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
