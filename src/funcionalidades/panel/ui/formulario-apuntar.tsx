"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { Campo, estilosCaja } from "@/compartido/ui/campo";
import { IconoAlerta } from "@/compartido/ui/iconos";
import { unir } from "@/compartido/ui/unir";
import { apuntarCita } from "@/funcionalidades/citas/acciones";
import { esquemaApuntar } from "@/funcionalidades/citas/logica/esquemas";
import { diaLargo, instanteEn, type Fecha } from "@/funcionalidades/citas/logica/fechas";
import {
  enfocarPrimerError,
  erroresCampos,
  type ErroresCampos,
} from "@/funcionalidades/cuentas/ui/errores-campos";
import { formatearDuracion, formatearPrecio } from "@/funcionalidades/servicios/logica/formato";
import { deReloj, enReloj, horasDeInicio, libreDesde } from "../logica/apuntar";
import type { Tramo } from "../logica/rejilla";
import { rutaPanel, type Consulta } from "../logica/vista";
import { useBorrador } from "./borrador";

export type ServicioParaApuntar = {
  id: number;
  nombre: string;
  duracionMinutos: number;
  precioCentimos: number;
};

// Apuntar a quien llama por teléfono. El día y la hora van en la dirección (el calendario tiene
// que enseñarlos); el nombre y el teléfono, nunca: se quedan en el formulario.
export function FormularioApuntar({
  servicios,
  consulta,
  libres,
  hoy,
  ultimoDia,
  siguienteAbierto,
  zona,
}: {
  servicios: ServicioParaApuntar[];
  consulta: Consulta;
  /** Ratos libres del día elegido. */
  libres: Tramo[];
  hoy: Fecha;
  ultimoDia: Fecha;
  siguienteAbierto: Fecha | undefined;
  zona: string;
}) {
  const router = useRouter();
  const { ponerBorrador } = useBorrador();
  const formulario = useRef<HTMLFormElement>(null);
  const [nombre, setNombre] = useState("");
  const [servicioId, setServicioId] = useState<number | null>(null);
  const [errores, setErrores] = useState<ErroresCampos>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const { fecha } = consulta;
  const servicio = servicios.find((s) => s.id === servicioId);
  const duracion = servicio?.duracionMinutos;
  const minuto = deReloj(consulta.hora);
  const horas = horasDeInicio(libres, duracion);
  const cabe = minuto !== null && horas.includes(minuto);
  // La hora elegida sigue en la lista aunque el servicio no quepa: se explica por qué.
  const opciones = minuto === null || cabe ? horas : [...horas, minuto].sort((a, b) => a - b);
  const errorHora =
    minuto === null
      ? errores.inicio
      : cabe
        ? undefined
        : duracion && libreDesde(libres, minuto)
          ? `No cabe: a las ${enReloj(minuto)} hay ${formatearDuracion(libreDesde(libres, minuto))} libres y hacen falta ${formatearDuracion(duracion)}.`
          : "A esa hora no se puede. Elige otra.";

  const nombreServicio = servicio?.nombre ?? "";
  useEffect(() => {
    ponerBorrador(
      minuto === null
        ? null
        : { fecha, desde: minuto, duracion: duracion ?? 30, nombre, servicio: nombreServicio },
    );
    return () => ponerBorrador(null);
  }, [ponerBorrador, fecha, minuto, duracion, nombre, nombreServicio]);

  const ir = (cambios: Partial<Consulta>) =>
    router.replace(rutaPanel({ ...consulta, ...cambios }), { scroll: false });

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const datos = new FormData(evento.currentTarget);
    const entrada = {
      servicioId: servicioId ?? 0,
      inicio: minuto === null ? "" : instanteEn(fecha, enReloj(minuto).padStart(5, "0"), zona),
      nombre: String(datos.get("nombre") ?? ""),
      telefono: String(datos.get("telefono") ?? ""),
    };
    const validacion = esquemaApuntar.safeParse(entrada);
    const nuevos = validacion.success ? {} : erroresCampos(validacion.error);
    if (nuevos.servicioId) nuevos.servicioId = "Elige un servicio.";
    if (nuevos.inicio) nuevos.inicio = "Elige una hora.";
    setErrores(nuevos);
    setMensaje(null);
    if (Object.keys(nuevos).length || !cabe) {
      requestAnimationFrame(() => enfocarPrimerError(formulario.current));
      return;
    }
    setEnviando(true);
    const resultado = await apuntarCita(entrada).catch(() => null);
    if (!resultado?.ok) {
      setEnviando(false);
      setErrores(
        Object.fromEntries(Object.entries(resultado?.campos ?? {}).map(([c, m]) => [c, m?.[0]])),
      );
      setMensaje(
        resultado?.mensaje ?? "No se ha guardado. Comprueba la conexión e inténtalo de nuevo.",
      );
      // Puede que alguien acabe de reservar por la web: se enseña el calendario al día.
      if (resultado) router.refresh();
      return;
    }
    router.replace(
      rutaPanel({ ...consulta, apuntar: false, hora: undefined, cita: resultado.datos.id }),
      { scroll: false },
    );
  }

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={enviar}
      aria-label="Apuntar cita"
      className="grid gap-4"
    >
      <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-3">
        <Campo
          etiqueta="Día"
          name="dia"
          type="date"
          required
          min={hoy}
          max={ultimoDia}
          value={fecha}
          onChange={(e) => {
            const dia = e.target.value;
            if (dia >= hoy && dia <= ultimoDia) ir({ fecha: dia, hora: undefined });
          }}
        />
        <div className="grid content-start gap-1.5">
          <label htmlFor="apuntar-hora" className="font-semibold">
            Hora
          </label>
          <select
            id="apuntar-hora"
            value={minuto ?? ""}
            onChange={(e) => ir({ hora: enReloj(Number(e.target.value)) })}
            aria-invalid={errorHora ? true : undefined}
            aria-describedby={errorHora ? "apuntar-hora-error" : undefined}
            className={unir(estilosCaja(!!errorHora), "tabular-nums")}
          >
            {minuto === null ? (
              <option value="" disabled>
                {horas.length ? "Elige" : "Ninguna"}
              </option>
            ) : null}
            {opciones.map((m) => (
              <option key={m} value={m}>
                {enReloj(m)}
              </option>
            ))}
          </select>
        </div>
        {!errorHora && !horas.length ? (
          <div className="col-span-2 flex flex-wrap items-center gap-x-3 text-sm font-semibold text-gris">
            <p>Ese día no queda ningún hueco{duracion ? " para este servicio" : ""}.</p>
            {siguienteAbierto ? (
              <Boton
                type="button"
                variante="secundario"
                tamano="compacto"
                className="mt-2"
                onClick={() => ir({ fecha: siguienteAbierto, hora: undefined })}
              >
                Ir al {diaLargo(siguienteAbierto)}
              </Boton>
            ) : null}
          </div>
        ) : null}
      </div>
      <Campo
        etiqueta="Nombre"
        name="nombre"
        autoComplete="off"
        maxLength={80}
        required
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        error={errores.nombre}
      />
      <Campo
        etiqueta="Teléfono"
        name="telefono"
        type="tel"
        inputMode="tel"
        autoComplete="off"
        required
        error={errores.telefono}
      />
      <fieldset
        aria-describedby={errores.servicioId ? "apuntar-servicio-error" : undefined}
        className="grid gap-1.5"
      >
        <legend className="mb-1.5 font-semibold">Servicio</legend>
        {errores.servicioId ? (
          <p
            id="apuntar-servicio-error"
            className="flex items-start gap-1.5 text-sm font-semibold text-error"
          >
            <IconoAlerta width={18} height={18} className="mt-px shrink-0" />
            {errores.servicioId}
          </p>
        ) : null}
        {servicios.map((s) => (
          <label
            key={s.id}
            className={unir(
              "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-control border px-3.5 py-2 font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-grafito",
              s.id === servicioId
                ? "border-tinta bg-tinta text-papel"
                : "border-niebla text-tinta hover:border-tinta",
            )}
          >
            <input
              type="radio"
              name="servicio"
              value={s.id}
              checked={s.id === servicioId}
              onChange={() => {
                setServicioId(s.id);
                setErrores((e) => ({ ...e, servicioId: undefined }));
              }}
              className="sr-only"
            />
            {s.nombre}{" "}
            <span className="shrink-0 font-normal tabular-nums">
              {formatearDuracion(s.duracionMinutos)}
            </span>
          </label>
        ))}
      </fieldset>
      <div className="pie-apuntar" aria-live="polite">
        {mensaje ? <Aviso tipo="error">{mensaje}</Aviso> : null}
        {/* Aquí, y no junto a la hora: al elegir servicio, la hora puede haber quedado arriba. */}
        {errorHora ? (
          <p
            id="apuntar-hora-error"
            className="flex items-start gap-1.5 text-sm font-semibold text-error"
          >
            <IconoAlerta width={18} height={18} className="mt-px shrink-0" />
            {errorHora}
          </p>
        ) : null}
        {servicio && cabe ? (
          <p className="text-lg font-semibold text-tinta tabular-nums">
            De {enReloj(minuto)} a {enReloj(minuto + servicio.duracionMinutos)},{" "}
            {formatearPrecio(servicio.precioCentimos)}
          </p>
        ) : null}
        <Boton
          type="submit"
          variante="oscuro"
          tamano="grande"
          cargando={enviando}
          textoCargando="Guardando…"
        >
          Guardar cita
        </Boton>
      </div>
    </form>
  );
}
