"use client";

import { useRef, useState, type FormEvent } from "react";
import { useReiniciarAlOcultar } from "@/compartido/navegacion";
import { RUTAS } from "@/compartido/rutas";
import { crearClienteNavegador } from "@/compartido/supabase/navegador";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { Campo } from "@/compartido/ui/campo";
import { esquemaRecuperar } from "../logica/esquemas";
import { AVISO_RECUPERAR, MENSAJES_AUTH, mensajeErrorAuth } from "../logica/errores-auth";
import { Captcha, type ControlCaptcha } from "./captcha";
import { enfocarPrimerError, erroresCampos, type ErroresCampos } from "./errores-campos";

// Pide el correo para cambiar la contraseña. Responde lo mismo exista o no la cuenta.
export function FormularioRecuperar() {
  const formulario = useRef<HTMLFormElement>(null);
  const captcha = useRef<ControlCaptcha>(null);
  const [errores, setErrores] = useState<ErroresCampos>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const alOcultar = useReiniciarAlOcultar();

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const datos = esquemaRecuperar.safeParse(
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
    try {
      const { error } = await crearClienteNavegador().auth.resetPasswordForEmail(datos.data.email, {
        redirectTo: `${window.location.origin}${RUTAS.contrasena}`,
        captchaToken: await captcha.current!.token(),
      });
      const texto = mensajeErrorAuth(error, "recuperar");
      if (texto) {
        setMensaje(texto);
        setEnviando(false);
        captcha.current?.reiniciar();
        return;
      }
      setEnviado(true);
      alOcultar(() => {
        setEnviado(false);
        setEnviando(false);
      });
    } catch {
      setMensaje(MENSAJES_AUTH.captcha);
      setEnviando(false);
      captcha.current?.reiniciar();
    }
  }

  if (enviado) {
    return (
      <Aviso tipo="exito" titulo="Mira tu correo">
        {AVISO_RECUPERAR}
      </Aviso>
    );
  }

  return (
    <form ref={formulario} noValidate onSubmit={enviar} className="grid gap-5">
      {mensaje ? <Aviso tipo="error">{mensaje}</Aviso> : null}
      <Campo
        etiqueta="Email de tu cuenta"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={errores.email}
      />
      <Captcha ref={captcha} />
      <Boton
        type="submit"
        variante="oscuro"
        tamano="grande"
        cargando={enviando}
        textoCargando="Enviando…"
      >
        Enviarme el enlace
      </Boton>
    </form>
  );
}
