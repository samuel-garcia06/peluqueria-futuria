-- =============================================================================
-- Esquema inicial: tablas, restricciones e índices.
--
-- La clave publicable de Supabase es pública: cualquiera puede hablar con la API sin
-- pasar por la web. Por eso las reglas importantes viven aquí y no solo en la web.
-- =============================================================================

-- btree_gist permite combinar "igual a" y "se solapa con" en una restricción de exclusión.
create extension if not exists btree_gist with schema extensions;

-- Nada nuevo en public queda expuesto a la API por defecto: cada permiso se concede a mano
-- en la migración de permisos. (Los proyectos antiguos de Supabase concedían todo de serie.)
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;

-- Esquema privado: la API no lo expone. Aquí van el rol de administradora, los ajustes y
-- las funciones auxiliares.
create schema if not exists private;
revoke all on schema private from public;

-- -----------------------------------------------------------------------------
-- Ajustes de reserva: ÚNICO sitio con los límites. Para cambiar uno, en el SQL Editor:
--   update private.ajustes_reserva set max_citas_activas = 4;
-- -----------------------------------------------------------------------------
create table private.ajustes_reserva (
  id boolean primary key default true check (id), -- garantiza una sola fila
  zona_horaria text not null default 'Europe/Madrid',
  rejilla_minutos integer not null default 15 check (rejilla_minutos in (5, 10, 15, 20, 30, 60)),
  antelacion_minima interval not null default interval '2 hours'
    check (antelacion_minima >= interval '0'),
  dias_vista integer not null default 60 check (dias_vista between 1 and 365),
  max_citas_activas integer not null default 3 check (max_citas_activas between 1 and 20),
  antelacion_cancelacion interval not null default interval '24 hours'
    check (antelacion_cancelacion >= interval '0')
);
insert into private.ajustes_reserva default values;

-- Rol de administradora. Nunca en perfiles ni en user_metadata: el usuario puede cambiarlos.
create table private.administradoras (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  creado_en timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Tablas públicas
-- -----------------------------------------------------------------------------
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default ''
    check (char_length(nombre) <= 80 and nombre = btrim(nombre) and nombre !~ '[[:cntrl:]]'),
  -- Normalizado: solo dígitos, con + opcional delante.
  telefono text check (telefono ~ '^\+?[0-9]{9,15}$'),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

-- Un servicio se desactiva, no se borra: las citas pasadas lo siguen referenciando.
create table public.servicios (
  id bigint generated always as identity primary key,
  nombre text not null check (char_length(nombre) between 1 and 80 and nombre = btrim(nombre)),
  descripcion text not null default '' check (char_length(descripcion) <= 500),
  categoria text not null
    check (char_length(categoria) between 1 and 40 and categoria = btrim(categoria)),
  precio_centimos integer not null check (precio_centimos between 0 and 1000000),
  duracion_minutos integer not null
    check (duracion_minutos between 5 and 600 and duracion_minutos % 5 = 0),
  orden integer not null default 0,
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index servicios_activos_orden on public.servicios (orden, id) where activo;

-- Franjas de apertura. Varias por día permiten el descanso de mediodía.
create table public.horarios (
  id bigint generated always as identity primary key,
  dia_semana smallint not null check (dia_semana between 1 and 7), -- 1 = lunes … 7 = domingo (ISO)
  apertura time(0) not null,
  cierre time(0) not null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint horarios_apertura_antes_de_cierre check (apertura < cierre),
  -- Dos franjas del mismo día no pueden pisarse (sí tocarse: 14:00 fin y 14:00 inicio).
  constraint horarios_sin_solapes exclude using gist (
    dia_semana with =,
    tsrange(date '2000-01-01' + apertura, date '2000-01-01' + cierre) with &&
  )
);

-- Vacaciones, festivos o franjas bloqueadas. En timestamptz: aguanta el cambio de hora.
create table public.cierres (
  id bigint generated always as identity primary key,
  inicio timestamptz not null,
  fin timestamptz not null,
  -- Motivo interno: los visitantes no pueden leerlo (ver permisos por columna).
  motivo text not null default '' check (char_length(motivo) <= 200),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint cierres_inicio_antes_de_fin check (inicio < fin)
);
create index cierres_rango on public.cierres using gist (tstzrange(inicio, fin));

create table public.citas (
  id uuid primary key default gen_random_uuid(), -- no adivinable, a diferencia de 1, 2, 3…
  cliente_id uuid not null references public.perfiles (id) on delete cascade,
  servicio_id bigint not null references public.servicios (id),
  inicio timestamptz not null,
  fin timestamptz not null,
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'confirmada', 'cancelada', 'completada', 'no_presentada')),
  -- Copia del servicio al reservar: cambiar después un precio no altera citas ya hechas.
  servicio_nombre text not null,
  precio_centimos integer not null check (precio_centimos >= 0),
  duracion_minutos integer not null check (duracion_minutos > 0),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  constraint citas_fin_coherente check (fin = inicio + duracion_minutos * interval '1 minute'),
  -- Una sola agenda: dos citas activas no pueden solaparse. La base de datos lo garantiza
  -- incluso si dos personas reservan el mismo hueco en el mismo instante.
  constraint citas_sin_solapes exclude using gist (tstzrange(inicio, fin) with &&)
    where (estado in ('pendiente', 'confirmada'))
);
create index citas_cliente_inicio on public.citas (cliente_id, inicio desc);
create index citas_servicio on public.citas (servicio_id);
create index citas_inicio on public.citas (inicio);

-- -----------------------------------------------------------------------------
-- Disparadores
-- -----------------------------------------------------------------------------
create function private.marcar_actualizado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

create trigger perfiles_actualizado before update on public.perfiles
  for each row execute function private.marcar_actualizado();
create trigger servicios_actualizado before update on public.servicios
  for each row execute function private.marcar_actualizado();
create trigger horarios_actualizado before update on public.horarios
  for each row execute function private.marcar_actualizado();
create trigger cierres_actualizado before update on public.cierres
  for each row execute function private.marcar_actualizado();
create trigger citas_actualizado before update on public.citas
  for each row execute function private.marcar_actualizado();

-- Crea el perfil al registrarse. Los metadatos llegan del navegador y cualquiera puede
-- manipularlos: se limpian y recortan. Un dato inválido se descarta en vez de bloquear el
-- registro; reservar_cita exige después nombre y teléfono válidos.
create function private.crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nombre text := btrim(left(regexp_replace(
    left(coalesce(new.raw_user_meta_data ->> 'nombre', ''), 200), '[[:cntrl:]]', '', 'g'), 80));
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

create trigger al_crear_usuario after insert on auth.users
  for each row execute function private.crear_perfil();
