"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useReiniciarAlOcultar } from "@/compartido/navegacion";
import { crearClienteNavegador } from "@/compartido/supabase/navegador";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { Campo } from "@/compartido/ui/campo";
import { esquemaNuevaContrasena } from "../logica/esquemas";
import { mensajeErrorAuth } from "../logica/errores-auth";
import { enfocarPrimerError, erroresCampos, type ErroresCampos } from "./errores-campos";

// Nueva contraseña para quien ya tiene sesión (también la que abre el enlace del correo).
export function FormularioContrasena() {
  const router = useRouter();
  const formulario = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<ErroresCampos>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const alOcultar = useReiniciarAlOcultar();

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const datos = esquemaNuevaContrasena.safeParse(
      Object.fromEntries(new FormData(evento.currentTarget)),
    );
    if (!datos.success) {
      setErrores(erroresCampos(datos.error));
      requestAnimationFrame(() => enfocarPrimerError(formulario.current));
      return;
    }
    setErrores({});
    setMensaje(null);
    setEnviando(true);
    const { error } = await crearClienteNavegador().auth.updateUser({
      password: datos.data.contrasena,
    });
    if (error) {
      setMensaje(mensajeErrorAuth(error, "contrasena"));
      setEnviando(false);
      return;
    }
    alOcultar(() => {
      setEnviando(false);
      formulario.current?.reset();
    });
    router.replace("/cuenta?aviso=contrasena");
    router.refresh();
  }

  return (
    <form ref={formulario} noValidate onSubmit={enviar} className="grid gap-5">
      {mensaje ? <Aviso tipo="error">{mensaje}</Aviso> : null}
      <Campo
        etiqueta="Contraseña nueva"
        name="contrasena"
        type="password"
        autoComplete="new-password"
        required
        ayuda="Al menos 10 caracteres. Mejor una frase que una palabra."
        error={errores.contrasena}
      />
      <Campo
        etiqueta="Repite la contraseña"
        name="repetir"
        type="password"
        autoComplete="new-password"
        required
        error={errores.repetir}
      />
      <Boton
        type="submit"
        variante="oscuro"
        tamano="grande"
        cargando={enviando}
        textoCargando="Guardando…"
      >
        Guardar contraseña
      </Boton>
    </form>
  );
}
