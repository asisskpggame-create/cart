#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for script in scripts/*.sh cli/eyvan cli/invite; do bash -n "$script"; done
npm run check:architecture
npm run test:architecture
python3 cli/tests/test_cli.py
python3 cli/tests/test_acceptance.py
npm run test:offline
bash scripts/test-backup.sh
if [[ ! -d node_modules ]]; then
  echo 'BLOCKED: install locked dependencies before release' >&2
  exit 1
fi
npm run typecheck
npm test
npm run build
python3 scripts/production-smoke.py
printf 'Automated checks passed; live acceptance and security sign-off still required.\n'
