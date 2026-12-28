-- =============================================================================
-- Correcciones de la revisión de seguridad (Parte 8). Detalle en docs/SEGURIDAD.md.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. dias_con_huecos: con fechas infinitas ('-infinity', 'infinity') la serie no acababa nunca
-- y cada llamada, sin sesión, ocupaba la base de datos hasta agotar su tiempo máximo. Ahora
-- el inicio siempre es una fecha real cercana y el final, como mucho 62 días después.
-- (365 es el máximo que admite ajustes_reserva.dias_vista.)
-- -----------------------------------------------------------------------------
create or replace function public.dias_con_huecos(p_servicio_id bigint, p_desde date, p_hasta date)
returns setof date
language sql
stable
security invoker
set search_path = ''
as $$
  with rango as (
    select least(greatest(p_desde, current_date - 1), current_date + 366) as inicio
  )
  select dia::date
  from rango,
    generate_series(
      rango.inicio::timestamp,
      least(p_hasta, rango.inicio + 62)::timestamp,
      interval '1 day'
    ) as dia
  where exists (select 1 from public.huecos_disponibles(p_servicio_id, dia::date))
  order by dia;
$$;

-- -----------------------------------------------------------------------------
-- 2. Reservar y cancelar en bucle: el límite de citas activas no lo frenaba, porque cada
-- cancelación libera una. Se limita cuántas citas puede crear un cliente en 24 horas. Las
-- que cancela el salón no cuentan: la clienta no tiene la culpa.
-- -----------------------------------------------------------------------------
alter table private.ajustes_reserva
  add column max_reservas_dia integer not null default 10
    check (max_reservas_dia between 1 and 1000);

alter table public.citas add column cancelada_por_cliente boolean not null default false;

create or replace function public.reservar_cita(p_servicio_id bigint, p_inicio timestamptz)
returns public.citas
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  a private.ajustes_reserva := private.ajustes();
  v_cliente uuid := (select auth.uid());
  v_perfil public.perfiles;
  v_servicio public.servicios;
  v_motivo text;
  v_cita public.citas;
begin
  if v_cliente is null then
    raise exception 'sin_sesion' using errcode = '42501';
  end if;

  -- Bloquea el perfil hasta terminar: dos reservas simultáneas del mismo cliente van una
  -- detrás de otra, así los límites por cliente no se pueden saltar en paralelo.
  select * into v_perfil from public.perfiles where id = v_cliente for update;
  if not found or v_perfil.nombre = '' or v_perfil.telefono is null then
    raise exception 'perfil_incompleto';
  end if;

  select * into v_servicio from public.servicios where id = p_servicio_id and activo;
  if not found then
    raise exception 'servicio_no_disponible';
  end if;

  v_motivo := private.motivo_hueco_no_valido(v_servicio.duracion_minutos, p_inicio);
  if v_motivo is not null then
    raise exception '%', v_motivo;
  end if;

  if (
    select count(*) from public.citas c
    where c.cliente_id = v_cliente
      and c.estado in ('pendiente', 'confirmada')
      and c.inicio > now()
  ) >= a.max_citas_activas then
    raise exception 'limite_citas';
  end if;

  if (
    select count(*) from public.citas c
    where c.cliente_id = v_cliente
      and c.creado_en > now() - interval '24 hours'
      and (c.estado <> 'cancelada' or c.cancelada_por_cliente)
  ) >= a.max_reservas_dia then
    raise exception 'demasiadas_reservas';
  end if;

  insert into public.citas (
    cliente_id, servicio_id, inicio, fin, servicio_nombre, precio_centimos, duracion_minutos
  ) values (
    v_cliente,
    v_servicio.id,
    p_inicio,
    p_inicio + v_servicio.duracion_minutos * interval '1 minute',
    v_servicio.nombre,
    v_servicio.precio_centimos,
    v_servicio.duracion_minutos
  )
  returning * into v_cita;

  return v_cita;
exception
  -- Otra persona reservó ese hueco en el mismo instante: la restricción de exclusión la frenó.
  when exclusion_violation then
    raise exception 'hueco_ocupado';
end;
$$;

-- Igual que antes, pero apunta que la canceló la clienta.
create or replace function public.cancelar_mi_cita(p_cita_id uuid)
returns public.citas
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  a private.ajustes_reserva := private.ajustes();
  v_cliente uuid := (select auth.uid());
  v_cita public.citas;
begin
  if v_cliente is null then
    raise exception 'sin_sesion' using errcode = '42501';
  end if;

  -- Si la cita es de otra persona responde igual que si no existiera: no se revela nada.
  select * into v_cita from public.citas
  where id = p_cita_id and cliente_id = v_cliente
  for update;
  if not found then
    raise exception 'cita_no_encontrada';
  end if;
  if v_cita.estado not in ('pendiente', 'confirmada') then
    raise exception 'cita_no_activa';
  end if;
  if v_cita.inicio < now() + a.antelacion_cancelacion then
    raise exception 'cancelacion_tardia';
  end if;

  update public.citas set estado = 'cancelada', cancelada_por_cliente = true
  where id = p_cita_id returning * into v_cita;
  return v_cita;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Datos de contacto. Sin ellos la administradora no puede llamar a quien tiene cita.
--   a) Una vez puestos, el nombre y el teléfono se pueden cambiar pero no vaciar.
--   b) Sin caracteres invisibles ni de cambio de dirección del texto: permitían un nombre en
--      blanco o que en el panel se leyera otra cosa.
-- -----------------------------------------------------------------------------
create function private.proteger_contacto()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (old.nombre <> '' and new.nombre = '')
     or (old.telefono is not null and new.telefono is null) then
    raise exception 'datos_no_validos';
  end if;
  return new;
end;
$$;
revoke execute on function private.proteger_contacto() from public, anon, authenticated;

create trigger perfiles_proteger_contacto before update on public.perfiles
  for each row execute function private.proteger_contacto();

create or replace function private.crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nombre text := btrim(left(btrim(regexp_replace(
    left(coalesce(new.raw_user_meta_data ->> 'nombre', ''), 200),
    '[[:cntrl:]\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g')), 80));
  v_telefono text := regexp_replace(
    left(coalesce(new.raw_user_meta_data ->> 'telefono', ''), 40), '[[:space:]().-]', '', 'g');
begin
  if v_telefono !~ '^\+?[0-9]{9,15}$' then
    v_telefono := null;
  end if;
  insert into public.perfiles (id, nombre, telefono) values (new.id, v_nombre, v_telefono);
  return new;
end;
$$;

update public.perfiles
set nombre = btrim(regexp_replace(nombre, '[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'))
where nombre ~ '[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]'
  and btrim(regexp_replace(nombre, '[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g')) <> '';
-- NOT VALID: se exige en cada alta o cambio sin que un nombre antiguo bloquee la migración.
alter table public.perfiles add constraint perfiles_nombre_visible
  check (nombre !~ '[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]') not valid;
