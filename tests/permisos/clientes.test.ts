import { describe, expect, it } from "vitest";
import { crearVisitante } from "../soporte/clientes";
import { prepararUsuarios } from "../soporte/preparacion";
import { diaConHuecos, esperarDenegado, esperarError, servicioCorto } from "../soporte/utilidades";

describe("cliente con sesión", () => {
  const usuarios = prepararUsuarios();

  it("lee su perfil pero no el de otro cliente", async () => {
    const { a, b } = usuarios;
    const propio = await a.db.from("perfiles").select("id, nombre, telefono");
    expect(propio.error).toBeNull();
    expect(propio.data?.map((perfil) => perfil.id)).toEqual([a.id]);

    const ajeno = await a.db.from("perfiles").select("id").eq("id", b.id);
    expect(ajeno.data).toEqual([]);
  });

  it("edita su nombre y teléfono, con validación en la base de datos", async () => {
    const { a } = usuarios;
    const bueno = await a.db.from("perfiles").update({ telefono: "611222333" }).eq("id", a.id);
    expect(bueno.error).toBeNull();

    const malo = await a.db.from("perfiles").update({ telefono: "llámame" }).eq("id", a.id);
    expect(malo.error?.code).toBe("23514"); // violación de CHECK

    const largo = await a.db
      .from("perfiles")
      .update({ nombre: "x".repeat(81) })
      .eq("id", a.id);
    expect(largo.error?.code).toBe("23514");
  });

  it("no puede editar el perfil de otro ni cambiar su propio id", async () => {
    const { a, b } = usuarios;
    const ajeno = await a.db
      .from("perfiles")
      .update({ nombre: "Hackeado" })
      .eq("id", b.id)
      .select();
    expect(ajeno.data ?? []).toEqual([]);
    const perfilB = await b.db.from("perfiles").select("nombre").eq("id", b.id).single();
    expect(perfilB.data?.nombre).not.toBe("Hackeado");

    esperarDenegado((await a.db.from("perfiles").update({ id: b.id }).eq("id", a.id)).error);
  });

  it("no puede insertar, modificar ni borrar citas directamente", async () => {
    const { a } = usuarios;
    const servicio = await servicioCorto(a.db);
    const { huecos } = await diaConHuecos(a.db, servicio.id, 1);
    const inicio = huecos[0]!;

    esperarDenegado(
      (
        await a.db.from("citas").insert({
          cliente_id: a.id,
          servicio_id: servicio.id,
          inicio,
          fin: inicio,
          servicio_nombre: "Gratis",
          precio_centimos: 0,
          duracion_minutos: 1,
          estado: "confirmada",
        })
      ).error,
    );

    // Con una cita propia real: no puede cambiarle el precio ni el estado.
    const reserva = await a.db.rpc("reservar_cita", {
      p_servicio_id: servicio.id,
      p_inicio: inicio,
    });
    expect(reserva.error).toBeNull();
    const id = (reserva.data as { id: string }).id;
    esperarDenegado((await a.db.from("citas").update({ precio_centimos: 0 }).eq("id", id)).error);
    esperarDenegado((await a.db.from("citas").update({ estado: "confirmada" }).eq("id", id)).error);
    esperarDenegado((await a.db.from("citas").delete().eq("id", id)).error);
  });

  it("no puede cambiar el estado de una cita ni con la función de administración", async () => {
    const { a } = usuarios;
    const { data } = await a.db.from("citas").select("id").limit(1).single();
    esperarError(
      (await a.db.rpc("cambiar_estado_cita", { p_cita_id: data!.id, p_estado: "confirmada" }))
        .error,
      "sin_permiso",
    );
  });

  it("no puede cambiar precios de servicios ni crear servicios", async () => {
    const { a } = usuarios;
    const servicio = await servicioCorto(a.db);
    const cambio = await a.db
      .from("servicios")
      .update({ precio_centimos: 1 })
      .eq("id", servicio.id)
      .select();
    expect(cambio.data ?? []).toEqual([]);
    const actual = await crearVisitante()
      .from("servicios")
      .select("precio_centimos")
      .eq("id", servicio.id)
      .single();
    expect(actual.data?.precio_centimos).toBe(servicio.precio_centimos);

    const nuevo = await a.db
      .from("servicios")
      .insert({ nombre: "Falso", categoria: "X", precio_centimos: 0, duracion_minutos: 15 });
    expect(nuevo.error?.code).toBe("42501"); // la política RLS lo frena
  });

  it("no puede hacerse administradora", async () => {
    const { a } = usuarios;
    // El esquema privado no está expuesto en la API.
    esperarDenegado(
      (await a.db.schema("private").from("administradoras").insert({ usuario_id: a.id })).error,
    );
    esperarDenegado((await a.db.schema("private").rpc("es_administradora")).error);
    esperarDenegado((await a.db.rpc("es_administradora")).error);

    // Cambiar sus propios metadatos no le da ningún permiso.
    await a.db.auth.updateUser({ data: { rol: "administradora", es_administradora: true } });
    esperarError((await a.db.rpc("cierres_con_motivo")).error, "sin_permiso");
    const todas = await a.db.from("perfiles").select("id");
    expect(todas.data?.map((perfil) => perfil.id)).toEqual([a.id]);
  });

  it("no escribe horarios ni cierres", async () => {
    const { a } = usuarios;
    const horario = await a.db
      .from("horarios")
      .insert({ dia_semana: 1, apertura: "08:00", cierre: "09:00" });
    expect(horario.error?.code).toBe("42501");
    const borrado = await a.db.from("horarios").delete().gte("dia_semana", 1).select();
    expect(borrado.data ?? []).toEqual([]);

    const ahora = Date.now();
    const cierre = await a.db.from("cierres").insert({
      inicio: new Date(ahora).toISOString(),
      fin: new Date(ahora + 3_600_000).toISOString(),
    });
    expect(cierre.error?.code).toBe("42501");
  });
});
