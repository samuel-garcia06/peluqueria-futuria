#!/usr/bin/env bash
# Prepara Supabase local (Docker) desde cero y lanza las pruebas de integración contra él.
set -euo pipefail
cd "$(dirname "$0")/.."
./scripts/preparar-local.sh
PRUEBAS_ENV=.env.pruebas-local npx vitest run --project integracion "$@"
