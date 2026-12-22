"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { Campo } from "@/compartido/ui/campo";
import { IconoAlerta } from "@/compartido/ui/iconos";
import { actualizarServicio, crearServicio } from "@/funcionalidades/servicios/acciones";
import type { ServicioAdmin } from "@/funcionalidades/servicios/datos";
import {
  esquemaActualizacionServicio,
  esquemaServicio,
} from "@/funcionalidades/servicios/logica/esquemas";
import {
  centimosAEuros,
  eurosACentimos,
  formatearDuracion,
} from "@/funcionalidades/servicios/logica/formato";
import {
  enfocarPrimerError,
  erroresCampos,
  type ErroresCampos,
} from "@/funcionalidades/cuentas/ui/errores-campos";

// Las citas empiezan cada 15 minutos: duraciones de 15 en 15 encajan sin dejar huecos sueltos.
const DURACIONES = Array.from({ length: 24 }, (_, i) => (i + 1) * 15);

export function FormularioServicio({
  servicio,
  categorias,
  ordenNuevo,
  alTerminar,
  alCancelar,
}: {
  servicio?: ServicioAdmin;
  categorias: string[];
  ordenNuevo: number;
  alTerminar: (mensaje: string) => void;
  alCancelar: () => void;
}) {
  const id = useId();
  const formulario = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<ErroresCampos>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const duraciones =
    servicio && !DURACIONES.includes(servicio.duracionMinutos)
      ? [...DURACIONES, servicio.duracionMinutos].sort((a, b) => a - b)
      : DURACIONES;

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const datos = new FormData(evento.currentTarget);
    const precio = eurosACentimos(String(datos.get("precio") ?? ""));
    const campos = {
      nombre: String(datos.get("nombre") ?? ""),
      categoria: String(datos.get("categoria") ?? ""),
      descripcion: String(datos.get("descripcion") ?? ""),
      precioCentimos: precio ?? Number.NaN,
      duracionMinutos: Number(datos.get("duracion")),
    };
    const validacion = servicio
      ? esquemaActualizacionServicio.safeParse({ id: servicio.id, ...campos })
      : esquemaServicio.safeParse({
          ...campos,
          orden: ordenNuevo,
          activo: datos.get("activo") === "on",
        });
    const nuevos = validacion.success ? {} : erroresCampos(validacion.error);
    if (precio === null)
      nuevos.precioCentimos = "Escribe el precio en euros, por ejemplo 28 o 28,50.";
    if (Object.keys(nuevos).length) {
      setErrores(nuevos);
      requestAnimationFrame(() => enfocarPrimerError(formulario.current));
      return;
    }
    setErrores({});
    setMensaje(null);
    setEnviando(true);
    const resultado = servicio
      ? await actualizarServicio({ id: servicio.id, ...campos })
      : await crearServicio({ ...campos, orden: ordenNuevo, activo: datos.get("activo") === "on" });
    setEnviando(false);
    if (!resultado.ok) {
      setErrores(
        Object.fromEntries(Object.entries(resultado.campos ?? {}).map(([c, m]) => [c, m?.[0]])),
      );
      setMensaje(resultado.mensaje);
      return;
    }
    alTerminar(
      servicio ? `«${resultado.datos.nombre}» guardado.` : `«${resultado.datos.nombre}» creado.`,
    );
  }

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={enviar}
      aria-label={servicio ? `Editar ${servicio.nombre}` : "Nuevo servicio"}
      className="grid gap-4 rounded-panel border border-grafito bg-papel p-4 sm:grid-cols-2 sm:p-5"
    >
      {mensaje ? (
        <Aviso tipo="error" className="sm:col-span-2">
          {mensaje}
        </Aviso>
      ) : null}
      <Campo
        etiqueta="Nombre"
        name="nombre"
        defaultValue={servicio?.nombre}
        maxLength={80}
        required
        error={errores.nombre}
        className="sm:col-span-2"
      />
      <Campo
        etiqueta="Categoría"
        name="categoria"
        list={`${id}-categorias`}
        defaultValue={servicio?.categoria}
        maxLength={40}
        required
        ayuda="Agrupa los servicios en la web (Corte, Color…)."
        error={errores.categoria}
      />
      <datalist id={`${id}-categorias`}>
        {categorias.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <Campo
        etiqueta="Precio (€)"
        name="precio"
        inputMode="decimal"
        defaultValue={servicio ? centimosAEuros(servicio.precioCentimos) : undefined}
        required
        ayuda="Por ejemplo 28 o 28,50."
        error={errores.precioCentimos}
      />
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-duracion`} className="text-[0.95rem] font-semibold">
          Duración
        </label>
        <select
          id={`${id}-duracion`}
          name="duracion"
          defaultValue={servicio?.duracionMinutos ?? 30}
          aria-invalid={errores.duracionMinutos ? true : undefined}
          className="min-h-12 w-full rounded-control border border-niebla bg-papel px-3 text-base text-tinta hover:border-grafito focus-visible:border-grafito focus-visible:ring-3 focus-visible:ring-grafito/20 focus-visible:outline-none"
        >
          {duraciones.map((m) => (
            <option key={m} value={m}>
              {formatearDuracion(m)}
            </option>
          ))}
        </select>
        {errores.duracionMinutos ? (
          <p className="flex items-start gap-1.5 text-sm font-semibold text-error">
            <IconoAlerta width={18} height={18} className="mt-px shrink-0" />
            {errores.duracionMinutos}
          </p>
        ) : null}
      </div>
      <div className="grid gap-1.5 sm:col-span-2">
        <label htmlFor={`${id}-descripcion`} className="text-[0.95rem] font-semibold">
          Descripción <span className="font-normal text-gris">(opcional)</span>
        </label>
        <textarea
          id={`${id}-descripcion`}
          name="descripcion"
          rows={2}
          maxLength={500}
          defaultValue={servicio?.descripcion}
          aria-invalid={errores.descripcion ? true : undefined}
          className="w-full rounded-control border border-niebla bg-papel px-3.5 py-3 text-base text-tinta hover:border-grafito focus-visible:border-grafito focus-visible:ring-3 focus-visible:ring-grafito/20 focus-visible:outline-none"
        />
        {errores.descripcion ? (
          <p className="text-sm font-semibold text-error">{errores.descripcion}</p>
        ) : null}
      </div>
      {servicio ? null : (
        <label className="flex min-h-11 items-center gap-3 font-semibold sm:col-span-2">
          <input type="checkbox" name="activo" defaultChecked className="size-5 accent-grafito" />
          Mostrar en la web desde ya
        </label>
      )}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Boton type="submit" variante="oscuro" cargando={enviando} textoCargando="Guardando…">
          {servicio ? "Guardar cambios" : "Crear servicio"}
        </Boton>
        <Boton variante="secundario" onClick={alCancelar} disabled={enviando}>
          Cancelar
        </Boton>
      </div>
    </form>
  );
}
