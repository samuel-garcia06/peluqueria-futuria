import { Boton } from "@/compartido/ui/boton";
import { Campo } from "@/compartido/ui/campo";
import { IconoBuscar } from "@/compartido/ui/iconos";
import { ESTADOS_CITA } from "@/funcionalidades/citas/logica/esquemas";
import { ESTADO_PANEL } from "./estado-cita";

// Formulario GET: los filtros quedan en la URL (se pueden guardar o volver atrás) y funciona
// sin JavaScript.
export function FiltrosCitas({
  desde,
  hasta,
  estado,
  busqueda,
}: {
  desde: string;
  hasta: string;
  estado: string;
  busqueda: string;
}) {
  return (
    <form
      action="/admin/citas"
      className="grid gap-4 rounded-panel border border-niebla bg-papel p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.5fr_auto] lg:items-end"
    >
      <input type="hidden" name="vista" value="lista" />
      <Campo etiqueta="Desde" name="desde" type="date" defaultValue={desde} required />
      <Campo etiqueta="Hasta" name="hasta" type="date" defaultValue={hasta} required />
      <div className="grid gap-1.5">
        <label htmlFor="filtro-estado" className="text-[0.95rem] font-semibold">
          Estado
        </label>
        <select
          id="filtro-estado"
          name="estado"
          defaultValue={estado}
          className="min-h-12 w-full rounded-control border border-niebla bg-papel px-3 text-base text-tinta hover:border-grafito focus-visible:border-grafito focus-visible:ring-3 focus-visible:ring-grafito/20 focus-visible:outline-none"
        >
          <option value="">Todos</option>
          {ESTADOS_CITA.map((e) => (
            <option key={e} value={e}>
              {ESTADO_PANEL[e].texto}
            </option>
          ))}
        </select>
      </div>
      <Campo
        etiqueta="Clienta"
        name="q"
        type="search"
        defaultValue={busqueda}
        placeholder="Nombre o teléfono"
        maxLength={60}
      />
      <Boton type="submit" variante="oscuro" className="sm:col-span-2 lg:col-span-1">
        <IconoBuscar />
        Buscar
      </Boton>
    </form>
  );
}
