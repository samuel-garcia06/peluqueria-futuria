-- =============================================================================
-- Citas apuntadas por la administradora para quien llama por teléfono y no tiene cuenta.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. De quién es la cita: O de un cliente con cuenta O de un contacto apuntado a mano.
-- La política de lectura no cambia: compara cliente_id con quien llama, así que una cita sin
-- cliente (null) solo la ve la administradora.
-- -----------------------------------------------------------------------------
alter table public.citas
  alter column cliente_id drop not null,
  add column contacto_nombre text,
  add column contacto_telefono text,
  add constraint citas_cliente_o_contacto check (
    (cliente_id is not null and contacto_nombre is null and contacto_telefono is null)
    or (cliente_id is null and contacto_nombre is not null and contacto_telefono is not null)
  ),
  -- Las mismas normas que perfiles.
  add constraint citas_contacto_nombre_valido check (
    char_length(contacto_nombre) between 1 and 80
    and contacto_nombre = btrim(contacto_nombre)
    and contacto_nombre !~ '[[:cntrl:]\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]'
  ),
  add constraint citas_contacto_telefono_valido check (contacto_telefono ~ '^\+?[0-9]{9,15}$');

-- -----------------------------------------------------------------------------
-- 2. «Hueco válido» sigue teniendo una sola definición. Ahora recibe la antelación exigida: la
-- web sigue usando la de ajustes_reserva y las citas por teléfono, ninguna.
-- -----------------------------------------------------------------------------
create function private.motivo_hueco_no_valido(
  p_duracion integer, p_inicio timestamptz, p_antelacion interval
)
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  a private.ajustes_reserva := private.ajustes();
  v_fin timestamptz := p_inicio + p_duracion * interval '1 minute';
  -- Hora local del negocio: así "9:30" es 9:30 en Madrid en invierno y en verano.
  v_local timestamp := p_inicio at time zone a.zona_horaria;
  v_local_fin timestamp := v_fin at time zone a.zona_horaria;
  v_hoy date := (now() at time zone a.zona_horaria)::date;
begin
  if p_inicio is null or p_duracion is null or p_antelacion is null then
    return 'datos_no_validos';
  end if;
  if extract(second from v_local) <> 0
     or extract(minute from v_local)::integer % a.rejilla_minutos <> 0 then
    return 'fuera_de_rejilla';
  end if;
  if p_inicio < now() + p_antelacion then
    return 'demasiado_pronto';
  end if;
  if v_local::date > v_hoy + a.dias_vista then
    return 'demasiado_lejos';
  end if;
  if not exists (
    select 1 from public.horarios h
    where h.dia_semana = extract(isodow from v_local)::integer
      and v_local >= v_local::date + h.apertura
      and v_local_fin <= v_local::date + h.cierre
  ) then
    return 'fuera_de_horario';
  end if;
  if exists (
    select 1 from public.cierres c
    where tstzrange(c.inicio, c.fin) && tstzrange(p_inicio, v_fin)
  ) then
    return 'cerrado';
  end if;
  if exists (
    select 1 from public.citas c
    where c.estado in ('pendiente', 'confirmada')
      and tstzrange(c.inicio, c.fin) && tstzrange(p_inicio, v_fin)
  ) then
    return 'hueco_ocupado';
  end if;
  return null;
end;
$$;

create or replace function private.motivo_hueco_no_valido(p_duracion integer, p_inicio timestamptz)
returns text
language plpgsql
stable
set search_path = ''
as $$
begin
  return private.motivo_hueco_no_valido(
    p_duracion, p_inicio, (private.ajustes()).antelacion_minima
  );
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Apuntar la cita. Solo la administradora. No cuentan ni las 2 horas de antelación ni los
-- límites por cliente. Precio, duración y fin se calculan aquí, y nace confirmada.
-- -----------------------------------------------------------------------------
create function public.apuntar_cita(
  p_servicio_id bigint, p_inicio timestamptz, p_nombre text, p_telefono text
)
returns public.citas
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_servicio public.servicios;
  v_motivo text;
  v_cita public.citas;
begin
  if not private.es_administradora() then
    raise exception 'sin_permiso' using errcode = '42501';
  end if;
  if p_nombre is null or p_telefono is null then
    raise exception 'datos_no_validos';
  end if;

  select * into v_servicio from public.servicios where id = p_servicio_id and activo;
  if not found then
    raise exception 'servicio_no_disponible';
  end if;

  v_motivo := private.motivo_hueco_no_valido(
    v_servicio.duracion_minutos, p_inicio, interval '0'
  );
  if v_motivo = 'demasiado_pronto' then
    v_motivo := 'en_el_pasado';
  end if;
  if v_motivo is not null then
    raise exception '%', v_motivo;
  end if;

  insert into public.citas (
    contacto_nombre, contacto_telefono, servicio_id, inicio, fin, estado,
    servicio_nombre, precio_centimos, duracion_minutos
  ) values (
    p_nombre,
    p_telefono,
    v_servicio.id,
    p_inicio,
    p_inicio + v_servicio.duracion_minutos * interval '1 minute',
    'confirmada',
    v_servicio.nombre,
    v_servicio.precio_centimos,
    v_servicio.duracion_minutos
  )
  returning * into v_cita;

  return v_cita;
exception
  -- Alguien reservó ese hueco por la web en el mismo instante.
  when exclusion_violation then
    raise exception 'hueco_ocupado';
  when check_violation then
    raise exception 'datos_no_validos';
end;
$$;

revoke execute on function
  private.motivo_hueco_no_valido(integer, timestamptz, interval),
  private.motivo_hueco_no_valido(integer, timestamptz),
  public.apuntar_cita(bigint, timestamptz, text, text)
from public, anon, authenticated;
grant execute on function public.apuntar_cita(bigint, timestamptz, text, text) to authenticated;
