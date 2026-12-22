-- =============================================================================
-- Permisos: RLS en todas las tablas, GRANT explícitos y mínimos, y EXECUTE solo a quien
-- lo necesita.
--
-- Roles de la API: anon = visitante sin sesión; authenticated = cualquier usuario con
-- sesión (clientes y administradora). La administradora se distingue dentro de las
-- políticas con private.es_administradora(), nunca con datos que el usuario pueda tocar.
-- Una política por operación y por rol.
-- =============================================================================

-- RLS activado en todas las tablas, también en las privadas (defensa en profundidad).
alter table public.perfiles enable row level security;
alter table public.servicios enable row level security;
alter table public.horarios enable row level security;
alter table public.cierres enable row level security;
alter table public.citas enable row level security;
alter table private.administradoras enable row level security;
alter table private.ajustes_reserva enable row level security;

-- Partir de cero por si el proyecto concede permisos de serie.
revoke all on public.perfiles, public.servicios, public.horarios, public.cierres, public.citas
  from anon, authenticated;
revoke all on private.administradoras, private.ajustes_reserva from anon, authenticated;

-- Las políticas llaman a private.es_administradora(): authenticated necesita poder usar el
-- esquema y ejecutar esa función. Las tablas privadas siguen sin ningún permiso.
grant usage on schema private to authenticated;

-- -----------------------------------------------------------------------------
-- perfiles: cada cliente lee y edita (solo nombre y teléfono) el suyo; la administradora
-- los lee todos. Nadie inserta (lo hace el disparador) ni borra.
-- -----------------------------------------------------------------------------
grant select on public.perfiles to authenticated;
grant update (nombre, telefono) on public.perfiles to authenticated;

create policy "perfiles: leer el propio, o todos si es administradora"
  on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or (select private.es_administradora()));

create policy "perfiles: editar solo el propio"
  on public.perfiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- servicios: todos ven los activos; la administradora ve todos, crea y edita. Sin DELETE:
-- un servicio se desactiva.
-- -----------------------------------------------------------------------------
grant select on public.servicios to anon, authenticated;
grant insert (nombre, descripcion, categoria, precio_centimos, duracion_minutos, orden, activo),
  update (nombre, descripcion, categoria, precio_centimos, duracion_minutos, orden, activo)
  on public.servicios to authenticated;

create policy "servicios: visitante ve los activos"
  on public.servicios for select to anon
  using (activo);

create policy "servicios: usuario ve los activos, administradora todos"
  on public.servicios for select to authenticated
  using (activo or (select private.es_administradora()));

create policy "servicios: solo administradora crea"
  on public.servicios for insert to authenticated
  with check ((select private.es_administradora()));

create policy "servicios: solo administradora edita"
  on public.servicios for update to authenticated
  using ((select private.es_administradora()))
  with check ((select private.es_administradora()));

-- -----------------------------------------------------------------------------
-- horarios: lectura pública; la administradora los gestiona.
-- -----------------------------------------------------------------------------
grant select on public.horarios to anon, authenticated;
grant insert (dia_semana, apertura, cierre), update (dia_semana, apertura, cierre), delete
  on public.horarios to authenticated;

create policy "horarios: visitante lee"
  on public.horarios for select to anon
  using (true);

create policy "horarios: usuario lee"
  on public.horarios for select to authenticated
  using (true);

create policy "horarios: solo administradora crea"
  on public.horarios for insert to authenticated
  with check ((select private.es_administradora()));

create policy "horarios: solo administradora edita"
  on public.horarios for update to authenticated
  using ((select private.es_administradora()))
  with check ((select private.es_administradora()));

create policy "horarios: solo administradora borra"
  on public.horarios for delete to authenticated
  using ((select private.es_administradora()));

-- -----------------------------------------------------------------------------
-- cierres: todos leen inicio y fin, pero NO el motivo interno (permiso por columna).
-- La administradora lo lee con public.cierres_con_motivo() y gestiona los cierres.
-- -----------------------------------------------------------------------------
grant select (id, inicio, fin) on public.cierres to anon, authenticated;
grant insert (inicio, fin, motivo), update (inicio, fin, motivo), delete
  on public.cierres to authenticated;

create policy "cierres: visitante lee"
  on public.cierres for select to anon
  using (true);

create policy "cierres: usuario lee"
  on public.cierres for select to authenticated
  using (true);

create policy "cierres: solo administradora crea"
  on public.cierres for insert to authenticated
  with check ((select private.es_administradora()));

create policy "cierres: solo administradora edita"
  on public.cierres for update to authenticated
  using ((select private.es_administradora()))
  with check ((select private.es_administradora()));

create policy "cierres: solo administradora borra"
  on public.cierres for delete to authenticated
  using ((select private.es_administradora()));

-- -----------------------------------------------------------------------------
-- citas: solo lectura (las propias, o todas si es administradora). Crear y modificar
-- se hace exclusivamente con las funciones de abajo.
-- -----------------------------------------------------------------------------
grant select on public.citas to authenticated;

create policy "citas: leer las propias, o todas si es administradora"
  on public.citas for select to authenticated
  using (cliente_id = (select auth.uid()) or (select private.es_administradora()));

-- -----------------------------------------------------------------------------
-- Funciones: primero se quita EXECUTE a todos y luego se concede lo mínimo.
-- -----------------------------------------------------------------------------
revoke execute on function
  private.ajustes(),
  private.es_administradora(),
  private.motivo_hueco_no_valido(integer, timestamptz),
  private.marcar_actualizado(),
  private.crear_perfil(),
  public.reglas_reserva(),
  public.huecos_disponibles(bigint, date),
  public.reservar_cita(bigint, timestamptz),
  public.cancelar_mi_cita(uuid),
  public.cambiar_estado_cita(uuid, text),
  public.cierres_con_motivo()
from public, anon, authenticated;

grant execute on function private.es_administradora() to authenticated;
grant execute on function public.reglas_reserva() to anon, authenticated;
grant execute on function public.huecos_disponibles(bigint, date) to anon, authenticated;
grant execute on function public.reservar_cita(bigint, timestamptz) to authenticated;
grant execute on function public.cancelar_mi_cita(uuid) to authenticated;
grant execute on function public.cambiar_estado_cita(uuid, text) to authenticated;
grant execute on function public.cierres_con_motivo() to authenticated;
