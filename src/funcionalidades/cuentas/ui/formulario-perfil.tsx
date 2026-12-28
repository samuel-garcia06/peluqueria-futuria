"use client";

import { useRef, useState, type FormEvent } from "react";
import { useReiniciarAlOcultar } from "@/compartido/navegacion";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { Campo } from "@/compartido/ui/campo";
import { actualizarMiPerfil } from "../acciones";
import type { Perfil } from "../datos";
import { esquemaPerfil } from "../logica/esquemas";
import { enfocarPrimerError, erroresCampos, type ErroresCampos } from "./errores-campos";

// Editar nombre y teléfono. Se valida aquí con el mismo esquema que usa el servidor.
export function FormularioPerfil({ inicial }: { inicial: Perfil }) {
  const formulario = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<ErroresCampos>({});
  const [estado, setEstado] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const alOcultar = useReiniciarAlOcultar();

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    setEstado(null);
    const entrada = Object.fromEntries(new FormData(evento.currentTarget));
    const datos = esquemaPerfil.safeParse(entrada);
    if (!datos.success) {
      setErrores(erroresCampos(datos.error));
      requestAnimationFrame(() => enfocarPrimerError(formulario.current));
      return;
    }
    setErrores({});
    setEnviando(true);
    const resultado = await actualizarMiPerfil({
      nombre: String(entrada.nombre),
      telefono: String(entrada.telefono),
    });
    setEnviando(false);
    if (resultado.ok) {
      setEstado({ tipo: "exito", texto: "Datos guardados." });
      alOcultar(() => setEstado(null));
      return;
    }
    setErrores(
      Object.fromEntries(Object.entries(resultado.campos ?? {}).map(([c, m]) => [c, m?.[0]])),
    );
    setEstado({ tipo: "error", texto: resultado.mensaje });
  }

  return (
    <form ref={formulario} noValidate onSubmit={enviar} className="grid max-w-md gap-5">
      <Campo
        etiqueta="Nombre"
        name="nombre"
        autoComplete="name"
        required
        maxLength={80}
        defaultValue={inicial.nombre}
        error={errores.nombre}
      />
      <Campo
        etiqueta="Teléfono"
        name="telefono"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        required
        defaultValue={inicial.telefono ?? ""}
        error={errores.telefono}
      />
      {estado ? <Aviso tipo={estado.tipo}>{estado.texto}</Aviso> : null}
      <Boton
        type="submit"
        variante="oscuro"
        cargando={enviando}
        textoCargando="Guardando…"
        className="justify-self-start"
      >
        Guardar cambios
      </Boton>
    </form>
  );
}
