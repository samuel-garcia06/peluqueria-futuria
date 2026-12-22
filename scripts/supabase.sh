#!/usr/bin/env bash
# Ejecuta la CLI de Supabase con una sesión propia de este proyecto, guardada fuera del
# repositorio (~/.config/supabase-peluqueria). Así no se toca la sesión de la CLI que el
# usuario usa en otros proyectos con otra cuenta.
export SUPABASE_HOME="$HOME/.config/supabase-peluqueria"
mkdir -p "$SUPABASE_HOME" && chmod 700 "$SUPABASE_HOME"
# Sin llavero del sistema, la CLI guarda el token en un archivo dentro de SUPABASE_HOME.
export DBUS_SESSION_BUS_ADDRESS="disabled:"
exec npx supabase "$@"
