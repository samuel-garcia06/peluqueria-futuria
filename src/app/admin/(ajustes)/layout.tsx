// Servicios y horario: páginas de lectura y formularios, más estrechas que el calendario.
export default function LayoutAjustes({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-margen pt-8 pb-16 lg:pt-12">{children}</div>;
}
