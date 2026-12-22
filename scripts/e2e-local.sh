#!/usr/bin/env bash
# Pruebas en navegador (Playwright) contra Supabase local en Docker, desde cero: compila la
# web apuntando al Supabase local, con la clave de PRUEBA de Turnstile, y la sirve en :3100.
set -euo pipefail
cd "$(dirname "$0")/.."
./scripts/preparar-local.sh

set -a
# shellcheck disable=SC1091
source .env.pruebas-local
set +a
# Las variables del sistema tienen prioridad sobre .env.local al compilar con Next.js.
export NEXT_PUBLIC_SUPABASE_URL="$PRUEBAS_SUPABASE_URL"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="$PRUEBAS_SUPABASE_PUBLISHABLE_KEY"
export NEXT_PUBLIC_SITE_URL="http://localhost:3100"
export NEXT_PUBLIC_TURNSTILE_SITE_KEY="1x00000000000000000000AA"
export E2E_LOCAL=1

npx playwright test "$@"
