"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { irRecargando, useReiniciarAlOcultar } from "@/compartido/navegacion";
import { RUTAS, conVuelta } from "@/compartido/rutas";
import { crearClienteNavegador } from "@/compartido/supabase/navegador";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { Campo } from "@/compartido/ui/campo";
import { esquemaRegistro } from "../logica/esquemas";
import { AVISO_REVISA_CORREO, MENSAJES_AUTH, mensajeErrorAuth } from "../logica/errores-auth";
import { Captcha, type ControlCaptcha } from "./captcha";
import { enfocarPrimerError, erroresCampos, type ErroresCampos } from "./errores-campos";

const enlace = "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

// Registro desde el navegador. Si el proyecto pide confirmar el email, Supabase no devuelve
// sesión y se muestra «revisa tu correo»; ese mismo aviso sale si el email ya tenía cuenta,
// para no revelarlo.
export function FormularioRegistro({ siguiente }: { siguiente: string }) {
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
    const datos = esquemaRegistro.safeParse(Object.fromEntries(new FormData(evento.currentTarget)));
    if (!datos.success) {
      setErrores(erroresCampos(datos.error));
      requestAnimationFrame(() => enfocarPrimerError(formulario.current));
      return;
    }
    setErrores({});
    setMensaje(null);
    setEnviando(true);
    try {
      // El enlace del correo vuelve a la página de destino sin parámetros (la elección de la
      // reserva se guarda en el navegador): las plantillas de correo no los escapan.
      const vuelta = new URL(siguiente, window.location.origin);
      const { data, error } = await crearClienteNavegador().auth.signUp({
        email: datos.data.email,
        password: datos.data.contrasena,
        options: {
          data: { nombre: datos.data.nombre, telefono: datos.data.telefono },
          emailRedirectTo: `${vuelta.origin}${vuelta.pathname}`,
          captchaToken: await captcha.current!.token(),
        },
      });
      const texto = mensajeErrorAuth(error, "registro");
      if (texto) {
        setMensaje(texto);
        setEnviando(false);
        captcha.current?.reiniciar();
        return;
      }
      if (data.session) {
        irRecargando(siguiente);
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
      <div className="grid gap-5">
        <Aviso tipo="exito" titulo="Revisa tu correo">
          {AVISO_REVISA_CORREO}
        </Aviso>
        <p className="text-gris">
          ¿No te llega? Mira en la carpeta de spam o espera un par de minutos.{" "}
          <Link href={conVuelta(RUTAS.entrar, siguiente)} className={`${enlace} text-grafito`}>
            Ir a iniciar sesión
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form ref={formulario} noValidate onSubmit={enviar} className="grid gap-5">
      {mensaje ? <Aviso tipo="error">{mensaje}</Aviso> : null}
      <Campo
        etiqueta="Nombre"
        name="nombre"
        autoComplete="name"
        required
        maxLength={80}
        error={errores.nombre}
      />
      <Campo
        etiqueta="Teléfono"
        name="telefono"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        required
        ayuda="Solo para avisarte si hay algún cambio en tu cita."
        error={errores.telefono}
      />
      <Campo
        etiqueta="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={errores.email}
      />
      <Campo
        etiqueta="Contraseña"
        name="contrasena"
        type="password"
        autoComplete="new-password"
        required
        ayuda="Al menos 10 caracteres. Mejor una frase que una palabra."
        error={errores.contrasena}
      />
      <Captcha ref={captcha} />
      <Boton
        type="submit"
        variante="oscuro"
        tamano="grande"
        cargando={enviando}
        textoCargando="Creando tu cuenta…"
      >
        Crear cuenta
      </Boton>
      <p className="text-sm text-gris">
        Usamos tus datos solo para gestionar tus citas. Más detalles en la{" "}
        <Link href={RUTAS.privacidad} className={`${enlace} text-grafito`}>
          política de privacidad
        </Link>
        .
      </p>
      <p className="text-gris">
        ¿Ya tienes cuenta?{" "}
        <Link
          href={conVuelta(RUTAS.entrar, siguiente) as Route}
          className={`${enlace} text-grafito`}
        >
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
