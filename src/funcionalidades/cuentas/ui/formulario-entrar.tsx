"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { irRecargando } from "@/compartido/navegacion";
import { RUTAS, conVuelta } from "@/compartido/rutas";
import { crearClienteNavegador } from "@/compartido/supabase/navegador";
import { Aviso } from "@/compartido/ui/aviso";
import { Boton } from "@/compartido/ui/boton";
import { Campo } from "@/compartido/ui/campo";
import { destinoAlEntrar } from "../acciones";
import { esquemaEntrar } from "../logica/esquemas";
import { MENSAJES_AUTH, mensajeErrorAuth } from "../logica/errores-auth";
import { Captcha, type ControlCaptcha } from "./captcha";
import { enfocarPrimerError, erroresCampos, type ErroresCampos } from "./errores-campos";

const enlace = "font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

// Inicio de sesión desde el navegador: así el límite de intentos de Supabase cuenta por la
// IP de cada persona. `siguiente` ya llega validado como ruta interna.
export function FormularioEntrar({ siguiente }: { siguiente: string }) {
  const formulario = useRef<HTMLFormElement>(null);
  const captcha = useRef<ControlCaptcha>(null);
  const [errores, setErrores] = useState<ErroresCampos>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const datos = esquemaEntrar.safeParse(Object.fromEntries(new FormData(evento.currentTarget)));
    if (!datos.success) {
      setErrores(erroresCampos(datos.error));
      requestAnimationFrame(() => enfocarPrimerError(formulario.current));
      return;
    }
    setErrores({});
    setMensaje(null);
    setEnviando(true);
    try {
      const { error } = await crearClienteNavegador().auth.signInWithPassword({
        email: datos.data.email,
        password: datos.data.contrasena,
        options: { captchaToken: await captcha.current!.token() },
      });
      if (error) {
        setMensaje(mensajeErrorAuth(error, "entrar"));
        setEnviando(false);
        captcha.current?.reiniciar();
        return;
      }
      irRecargando(
        siguiente === RUTAS.cuenta ? await destinoAlEntrar().catch(() => RUTAS.cuenta) : siguiente,
      );
    } catch {
      setMensaje(MENSAJES_AUTH.captcha);
      setEnviando(false);
      captcha.current?.reiniciar();
    }
  }

  return (
    <form ref={formulario} noValidate onSubmit={enviar} className="grid gap-5">
      {mensaje ? <Aviso tipo="error">{mensaje}</Aviso> : null}
      <Campo
        etiqueta="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={errores.email}
      />
      <div className="grid gap-2">
        <Campo
          etiqueta="Contraseña"
          name="contrasena"
          type="password"
          autoComplete="current-password"
          required
          error={errores.contrasena}
        />
        <Link href={RUTAS.recuperar} className={`${enlace} justify-self-start py-1 text-sm`}>
          ¿Has olvidado tu contraseña?
        </Link>
      </div>
      <Captcha ref={captcha} />
      <Boton
        type="submit"
        variante="oscuro"
        tamano="grande"
        cargando={enviando}
        textoCargando="Entrando…"
      >
        Entrar
      </Boton>
      <p className="text-gris">
        ¿Es tu primera vez?{" "}
        <Link href={conVuelta(RUTAS.registro, siguiente)} className={`${enlace} text-grafito`}>
          Crea tu cuenta
        </Link>
      </p>
    </form>
  );
}
