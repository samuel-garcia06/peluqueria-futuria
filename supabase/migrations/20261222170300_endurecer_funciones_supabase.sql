-- Los proyectos nuevos de Supabase traen public.rls_auto_enable(): la función del disparador
-- de eventos que activa RLS en cada tabla nueva de public. Viene con EXECUTE para anon y
-- authenticated, y el Security Advisor lo avisa. No es explotable (devuelve event_trigger y
-- no se puede llamar por la API), pero nadie necesita ejecutarla a mano: se quita el permiso.
-- El disparador sigue funcionando porque PostgreSQL no comprueba EXECUTE al lanzarlo.
-- Condicional: la copia local de Supabase (Docker) no trae esta función.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
