"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { entorno } from "@/config/entorno";

// CAPTCHA de Cloudflare Turnstile, cargado a mano (sin dependencias) y en modo explícito.
// Solo se ve si Cloudflare necesita preguntar algo; casi siempre pasa sin que se note.
// El token vale una sola vez: tras cada intento hay que pedir otro con reiniciar().

type Turnstile = {
  render: (contenedor: HTMLElement, opciones: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let carga: Promise<Turnstile> | null = null;

function cargarTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  carga ??= new Promise((resolver, rechazar) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolver(window.turnstile) : rechazar(new Error("turnstile"));
    script.onerror = () => {
      carga = null;
      rechazar(new Error("turnstile"));
    };
    document.head.append(script);
  });
  return carga;
}

export type ControlCaptcha = {
  /** Espera al token (como mucho 20 s). Falla si el CAPTCHA no ha podido cargarse. */
  token: () => Promise<string>;
  /** Pide un token nuevo: hay que llamarlo tras cada intento, salga bien o mal. */
  reiniciar: () => void;
};

export function Captcha({ ref }: { ref: Ref<ControlCaptcha> }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const token = useRef<string | null>(null);
  const esperando = useRef<{ resolver: (t: string) => void; rechazar: () => void }[]>([]);
  const [fallo, setFallo] = useState(false);
  const fallido = useRef(false);

  useEffect(() => {
    let montado = true;
    const marcarFallo = () => {
      token.current = null;
      fallido.current = true;
      setFallo(true);
      for (const espera of esperando.current.splice(0)) espera.rechazar();
    };
    cargarTurnstile()
      .then((turnstile) => {
        if (!montado || !contenedor.current) return;
        widget.current = turnstile.render(contenedor.current, {
          sitekey: entorno().NEXT_PUBLIC_TURNSTILE_SITE_KEY,
          language: "es",
          theme: "light",
          size: "flexible",
          appearance: "interaction-only",
          callback: (nuevo: string) => {
            token.current = nuevo;
            fallido.current = false;
            setFallo(false);
            for (const espera of esperando.current.splice(0)) espera.resolver(nuevo);
          },
          "expired-callback": () => {
            token.current = null;
          },
          "error-callback": marcarFallo,
        });
      })
      .catch(() => montado && marcarFallo());
    return () => {
      montado = false;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      token: () => {
        if (token.current) return Promise.resolve(token.current);
        if (fallido.current) return Promise.reject(new Error("captcha"));
        return new Promise<string>((resolver, rechazar) => {
          const espera = { resolver, rechazar: () => rechazar(new Error("captcha")) };
          esperando.current.push(espera);
          setTimeout(() => {
            esperando.current = esperando.current.filter((e) => e !== espera);
            espera.rechazar();
          }, 20_000);
        });
      },
      reiniciar: () => {
        token.current = null;
        if (widget.current) window.turnstile?.reset(widget.current);
      },
    }),
    [],
  );

  return (
    <div>
      <div ref={contenedor} />
      {fallo ? (
        <p role="alert" className="text-sm font-semibold text-error">
          No se ha podido cargar la comprobación contra robots. Recarga la página; si sigue
          fallando, prueba a desactivar el bloqueador de anuncios en esta web.
        </p>
      ) : null}
    </div>
  );
}
