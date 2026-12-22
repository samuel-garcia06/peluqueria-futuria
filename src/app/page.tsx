import { negocio } from "@/config/negocio";

// Portada provisional hasta la Parte 5: solo confirma que la app arranca.
export default function Portada() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-6 py-24">
      <h1 className="text-4xl font-semibold tracking-tight">{negocio.nombre}</h1>
      <p className="text-lg">Web en construcción. Muy pronto podrás reservar tu cita aquí.</p>
    </main>
  );
}
