#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
if [[ -f .eyvan-image-tag ]]; then export EYVAN_IMAGE_TAG="$(cat .eyvan-image-tag)"; fi
compose=(docker compose --env-file .env.production -f compose.production.yml)
mkdir -p backups
out="backups/$(date -u +%Y%m%dT%H%M%SZ)-$$"
mkdir "$out"
trap 'rm -rf -- "$out"' ERR
"${compose[@]}" exec -T postgres pg_dump -U eyvan -d eyvan -Fc > "$out/db.dump"
"${compose[@]}" exec -T postgres pg_restore --list < "$out/db.dump" > /dev/null
"${compose[@]}" exec -T app tar -C /app/uploads -czf - . > "$out/uploads.tar.gz"
tar -tzf "$out/uploads.tar.gz" >/dev/null
(cd "$out"; sha256sum db.dump uploads.tar.gz > SHA256SUMS)
printf 'Backup: %s\n' "$out"
