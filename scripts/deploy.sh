#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -f .eyvan-image-tag ]]; then export EYVAN_IMAGE_TAG="$(cat .eyvan-image-tag)"; fi
[[ -f .env.production ]] || { echo 'Create .env.production from .env.production.example'; exit 1; }
compose=(docker compose --env-file .env.production -f compose.production.yml)
"${compose[@]}" config --quiet
"${compose[@]}" build migrate
"${compose[@]}" run --rm --no-deps migrate npm run typecheck
"${compose[@]}" up -d --wait --wait-timeout 120 postgres
"${compose[@]}" up -d --force-recreate migrate
if ! "${compose[@]}" wait migrate; then
  "${compose[@]}" logs --tail 50 migrate >&2 || :
  exit 1
fi
container_id=$("${compose[@]}" ps -aq migrate)
[[ -n "$container_id" && "$(docker inspect --format '{{.State.ExitCode}}' "$container_id")" == 0 ]] || { echo "Migration failed" >&2; exit 1; }
"${compose[@]}" up -d --wait --wait-timeout 120 app
