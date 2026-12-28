"use client";

import Link from "next/link";
import { useRef } from "react";
import { negocio } from "@/config/negocio";
import { RUTAS, SIN_PRECARGA } from "@/compartido/rutas";
import { IconoCerrar, IconoMenu, IconoTelefono } from "@/compartido/ui/iconos";
import { Logotipo } from "@/compartido/ui/logotipo";
import { SECCIONES, enlaceTelefono } from "../enlaces";

// Menú de móvil con <dialog> nativo: atrapa el foco, se cierra con Escape y devuelve el
// foco al botón que lo abrió, sin código extra.
export function MenuMovil() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const cerrar = () => dialogo.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogo.current?.showModal()}
        className="ml-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end gap-2 rounded-control pl-2 font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-grafito sm:ml-4 lg:hidden"
      >
        <IconoMenu width={26} height={26} />
        <span className="max-sm:sr-only">Menú</span>
      </button>

      <dialog
        ref={dialogo}
        aria-label="Menú"
        onClick={(e) => e.target === e.currentTarget && cerrar()}
        className="menu-movil m-0 ml-auto h-dvh max-h-none w-[min(24rem,100%)] max-w-none bg-papel p-0 text-grafito backdrop:bg-tinta/40"
      >
        <div className="flex h-full flex-col px-6 pt-4 pb-8">
          <div className="flex items-center justify-between">
            <Logotipo className="text-2xl text-tinta" />
            <button
              type="button"
              onClick={cerrar}
              autoFocus
              className="-mr-2 inline-flex size-11 items-center justify-center rounded-control focus-visible:outline-3 focus-visible:outline-grafito"
            >
              <IconoCerrar width={24} height={24} />
              <span className="sr-only">Cerrar menú</span>
            </button>
          </div>
          <nav aria-label="Principal" className="mt-10">
            <ul className="grid gap-1">
              {SECCIONES.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    onClick={cerrar}
                    className="block py-2.5 titular text-[2.6rem] leading-none text-tinta underline-offset-8 hover:underline focus-visible:underline focus-visible:outline-none"
                  >
                    {s.texto}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href={RUTAS.cuenta}
                  {...SIN_PRECARGA}
                  onClick={cerrar}
                  className="block py-2.5 titular text-[2.6rem] leading-none text-tinta underline-offset-8 hover:underline focus-visible:underline focus-visible:outline-none"
                >
                  Mi cuenta
                </Link>
              </li>
            </ul>
          </nav>
          <a
            href={enlaceTelefono}
            className="mt-auto inline-flex items-center gap-3 py-3 text-lg font-semibold"
          >
            <IconoTelefono />
            {negocio.contacto.telefonoVisible}
          </a>
        </div>
      </dialog>
    </>
  );
}
