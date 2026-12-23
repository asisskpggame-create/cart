#!/usr/bin/env bash
set -euo pipefail
[[ $# == 1 ]] || { echo 'Usage: restore-drill.sh BACKUP_DIRECTORY' >&2; exit 2; }
backup=$(cd -- "$1" && pwd -P)
cd "$(dirname "$0")/.."
if [[ -f .eyvan-image-tag ]]; then export EYVAN_IMAGE_TAG="$(cat .eyvan-image-tag)"; fi
bash scripts/verify-backup.sh "$backup"
compose=(docker compose --env-file .env.production -f compose.production.yml)
# Restore only into a new disposable database; never overwrite production.
db="eyvan_drill_$(date +%s)_$$"
"${compose[@]}" exec -T postgres createdb -U eyvan "$db"
trap '"${compose[@]}" exec -T postgres dropdb -U eyvan --if-exists "$db"' EXIT
"${compose[@]}" exec -T postgres pg_restore -U eyvan --exit-on-error --no-owner -d "$db" < "$backup/db.dump"
"${compose[@]}" exec -T postgres psql -U eyvan -d "$db" -v ON_ERROR_STOP=1 -c "SELECT count(*) AS public_tables FROM information_schema.tables WHERE table_schema = 'public';"
printf 'Database restore drill completed; disposable database will be removed.\n'
