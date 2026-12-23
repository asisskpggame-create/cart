#!/usr/bin/env bash
# Read-only deployment smoke checks. No payment, login or data mutation.
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $# -le 1 && ( $# -eq 0 || "${1:-}" == "--local-only" ) ]] || { echo "Usage: acceptance.sh [--local-only]" >&2; exit 2; }
local_only="${1:-}"
[[ -f .env.production ]] || { echo "Missing .env.production" >&2; exit 1; }
[[ ! -f .eyvan-image-tag ]] || export EYVAN_IMAGE_TAG="$(cat .eyvan-image-tag)"
# Match the legacy CLI's persistent compose project.
export COMPOSE_PROJECT_NAME=eyvan
compose=(docker compose --env-file .env.production -f compose.production.yml)
fails=0; pending=0
check() { local title="$1"; shift; if "$@"; then printf '[PASS] %s\n' "$title"; else printf '[FAIL] %s\n' "$title"; fails=$((fails+1)); fi; }
skip() { printf '[PENDING] %s\n' "$*"; pending=$((pending+1)); }
local_http() { curl --noproxy '*' -fsS --max-time 10 "$@"; }
ready() { local_http http://127.0.0.1:3000/api/v1/ready | python3 -c 'import sys,json; d=json.load(sys.stdin); assert d.get("success") is True and d.get("data",{}).get("database")=="ok"'; }
bind_ok() { [[ "$("${compose[@]}" port app 3000)" == "127.0.0.1:3000" ]]; }
migrations_ok() {
    local expected actual
    expected=$(python3 -c 'import json,hashlib,pathlib; print("\n".join(hashlib.sha256(pathlib.Path("drizzle",e["tag"]+".sql").read_bytes()).hexdigest() for e in json.load(open("drizzle/meta/_journal.json"))["entries"]))') || return 1
    actual=$("${compose[@]}" exec -T postgres psql -U eyvan -d eyvan -At -v ON_ERROR_STOP=1 -c 'SELECT hash FROM drizzle.__drizzle_migrations ORDER BY created_at,id;') || return 1
    [[ -n "$actual" && "$actual" == "$expected" ]]
}
frontend() {
    local html asset
    html=$(local_http http://127.0.0.1:3000/) || return 1
    asset=$(python3 -c 'import re,sys; d=sys.stdin.read(); assert "<html" in d; m=re.search(r"src=\"(/assets/[^\"]+\.js)\"",d); assert m; print(m.group(1))' <<< "$html") || return 1
    local_http -o /dev/null "http://127.0.0.1:3000$asset"
}
asset_missing() { [[ "$(curl --noproxy '*' -sS --max-time 10 -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/assets/__acceptance_missing__.js)" == 404 ]]; }
tls_ok() {
    local url
    url=$(sed -n 's/^APP_URL=//p' .env.production); url="${url%/}"
    [[ "$url" =~ ^https://[A-Za-z0-9.-]+$ ]] || return 1
    [[ "$(curl --proto '=https' -sS --max-time 20 -o /dev/null -w '%{http_code}' "$url/")" == 200 ]] &&
      curl --proto '=https' -fsS --max-time 20 "$url/api/v1/ready" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert d.get("success") is True and d.get("data",{}).get("database")=="ok"'
}
check "Compose configuration" "${compose[@]}" config --quiet
check "App bound only to loopback" bind_ok
check "HTTP and live database readiness" ready
check "Migration journal matches installed database" migrations_ok
check "Upload directory writable, app not root" "${compose[@]}" exec -T app sh -c 'test -w /app/uploads && test "$(id -u)" != 0'
check "Frontend and hashed JavaScript" frontend
check "Missing asset returns 404" asset_missing
if "${compose[@]}" exec -T app sh -c 'test -r /run/eyvan-auth/firebase.json' >/dev/null 2>&1; then
    printf '[PASS] Firebase credential readable by app (not a login test)\n'
else skip "Firebase service-account file missing or unreadable"; fi
if [[ "$local_only" == "--local-only" ]]; then skip "Public HTTPS intentionally not checked"; else check "Public HTTPS and readiness" tls_ok; fi
skip "Manual real browser Google sign-in, upload, publish, guest RSVP and payment acceptance"
printf '\n%d failure(s), %d pending check(s).\n' "$fails" "$pending"
if (( fails > 0 )); then exit 1; fi
# Infrastructure smoke success does not constitute release acceptance.
exit 0
