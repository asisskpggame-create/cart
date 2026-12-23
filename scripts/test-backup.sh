#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mkdir "$tmp/media"; printf test > "$tmp/media/a"
printf fixture > "$tmp/db.dump"
tar -czf "$tmp/uploads.tar.gz" -C "$tmp/media" .
(cd "$tmp"; sha256sum db.dump uploads.tar.gz > SHA256SUMS)
bash scripts/verify-backup.sh "$tmp"
printf corrupt >> "$tmp/db.dump"
if bash scripts/verify-backup.sh "$tmp" >/dev/null 2>&1; then echo 'Corruption accepted' >&2; exit 1; fi
printf 'Two backup verification cases passed (fixture only).\n'
