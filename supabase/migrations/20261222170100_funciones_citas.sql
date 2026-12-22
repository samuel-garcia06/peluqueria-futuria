-- =============================================================================
-- Funciones de citas: las ÚNICAS vías para crear o modificar citas.
--
-- Son SECURITY DEFINER (se ejecutan con permisos del propietario) porque los clientes no
-- tienen INSERT ni UPDATE sobre citas. Por eso cada una comprueba quién llama, usa
-- search_path vacío y nombres con esquema, y se le quita EXECUTE a PUBLIC en la migración
-- de permisos antes de concederla solo a quien la necesita.
--
-- Los errores se lanzan con un código corto (p. ej. 'hueco_ocupado') como mensaje; la web
-- lo traduce a un texto claro en español.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Auxiliares privadas (no expuestas en la API)
-- -----------------------------------------------------------------------------
create function private.ajustes()
returns private.ajustes_reserva
language sql
stable
set search_path = ''
as $$
  select * from private.ajustes_reserva where id;
$$;

-- La usan las políticas RLS. SECURITY DEFINER porque los usuarios no pueden leer
-- private.administradoras; solo responde por quien llama, nunca por otro usuario.
create function private.es_administradora()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.administradoras where usuario_id = (select auth.uid())
  );
$$;

-- Devuelve por qué no se puede reservar en ese hueco, o null si se puede. Es la única
-- definición de "hueco válido": la usan tanto huecos_disponibles como reservar_cita.
create function private.motivo_hueco_no_valido(p_duracion integer, p_inicio timestamptz)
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
  if p_inicio is null or p_duracion is null then
    return 'datos_no_validos';
  end if;
  if extract(second from v_local) <> 0
     or extract(minute from v_local)::integer % a.rejilla_minutos <> 0 then
    return 'fuera_de_rejilla';
  end if;
  if p_inicio < now() + a.antelacion_minima then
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

-- -----------------------------------------------------------------------------
-- Públicas (expuestas en la API)
-- -----------------------------------------------------------------------------

-- Límites vigentes, para que la web los muestre ("cancela hasta 24 h antes").
create function public.reglas_reserva()
returns table (
  zona_horaria text,
  rejilla_minutos integer,
  antelacion_minima_minutos integer,
  dias_vista integer,
  max_citas_activas integer,
  antelacion_cancelacion_minutos integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    a.zona_horaria,
    a.rejilla_minutos,
    (extract(epoch from a.antelacion_minima) / 60)::integer,
    a.dias_vista,
    a.max_citas_activas,
    (extract(epoch from a.antelacion_cancelacion) / 60)::integer
  from private.ajustes_reserva a
  where a.id;
$$;

-- Horas de inicio libres para un servicio en un día. Devuelve SOLO horas: ningún dato de
-- otras citas. Pueden llamarla visitantes sin sesión.
create function public.huecos_disponibles(p_servicio_id bigint, p_fecha date)
returns setof timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a private.ajustes_reserva := private.ajustes();
  v_hoy date := (now() at time zone a.zona_horaria)::date;
  v_paso interval := a.rejilla_minutos * interval '1 minute';
  v_duracion integer;
begin
  if p_fecha is null or p_fecha < v_hoy or p_fecha > v_hoy + a.dias_vista then
    return;
  end if;
  select s.duracion_minutos into v_duracion
  from public.servicios s
  where s.id = p_servicio_id and s.activo;
  if v_duracion is null then
    return;
  end if;
  -- Recorre el día en la rejilla (hora local) y se queda con los huecos válidos.
  return query
    select candidato.inicio
    from (
      select local at time zone a.zona_horaria as inicio
      from generate_series(p_fecha::timestamp, p_fecha + interval '1 day' - v_paso, v_paso) as local
    ) as candidato
    where private.motivo_hueco_no_valido(v_duracion, candidato.inicio) is null
    order by candidato.inicio;
end;
$$;

-- Reserva una cita para quien llama. Cliente, precio, duración y fin se deciden aquí, no
-- en el navegador.
create function public.reservar_cita(p_servicio_id bigint, p_inicio timestamptz)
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
  -- detrás de otra, así el límite de citas activas no se puede saltar en paralelo.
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

-- Cancela una cita propia, activa y con antelación suficiente. Si falta menos, la web
-- invita a llamar por teléfono.
create function public.cancelar_mi_cita(p_cita_id uuid)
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

  update public.citas set estado = 'cancelada' where id = p_cita_id returning * into v_cita;
  return v_cita;
end;
$$;

-- Cambia el estado de una cita. Solo administradora y solo transiciones válidas:
--   pendiente  → confirmada | cancelada
--   confirmada → cancelada | completada | no_presentada
-- cancelada, completada y no_presentada son finales.
create function public.cambiar_estado_cita(p_cita_id uuid, p_estado text)
returns public.citas
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_cita public.citas;
begin
  if not private.es_administradora() then
    raise exception 'sin_permiso' using errcode = '42501';
  end if;

  select * into v_cita from public.citas where id = p_cita_id for update;
  if not found then
    raise exception 'cita_no_encontrada';
  end if;

  if not (
    (v_cita.estado = 'pendiente' and p_estado in ('confirmada', 'cancelada'))
    or (v_cita.estado = 'confirmada' and p_estado in ('cancelada', 'completada', 'no_presentada'))
  ) then
    raise exception 'transicion_no_valida';
  end if;
  -- No se puede dar por hecha (o por faltada) una cita que aún no ha empezado.
  if p_estado in ('completada', 'no_presentada') and v_cita.inicio > now() then
    raise exception 'cita_no_iniciada';
  end if;

  update public.citas set estado = p_estado where id = p_cita_id returning * into v_cita;
  return v_cita;
end;
$$;

-- Cierres con su motivo interno: solo para la administradora. El resto de roles solo puede
-- leer inicio y fin de public.cierres (permisos por columna).
create function public.cierres_con_motivo()
returns setof public.cierres
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.es_administradora() then
    raise exception 'sin_permiso' using errcode = '42501';
  end if;
  return query select * from public.cierres order by inicio;
end;
$$;
