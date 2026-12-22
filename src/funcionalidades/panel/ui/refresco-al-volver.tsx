"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// La peluquera deja el móvil y vuelve a cogerlo: al volver a la pestaña se piden los datos
// de nuevo, para no confirmar sobre una agenda vieja.
export function RefrescoAlVolver() {
  const router = useRouter();
  useEffect(() => {
    const alVolver = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, [router]);
  return null;
}
