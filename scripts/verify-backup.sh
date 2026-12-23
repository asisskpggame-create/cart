#!/usr/bin/env bash
set -euo pipefail
[[ $# == 1 ]] || { echo 'Usage: verify-backup.sh BACKUP_DIRECTORY' >&2; exit 2; }
cd -- "$1"
[[ -s db.dump && -s uploads.tar.gz && -f SHA256SUMS ]]
# Only accept the two expected entries, never paths supplied by the manifest.
diff -u SHA256SUMS <(sha256sum db.dump uploads.tar.gz)
tar -tzf uploads.tar.gz >/dev/null
printf 'Backup checksums and media archive verified. Database restore not tested.\n'
