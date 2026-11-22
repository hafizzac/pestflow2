#!/usr/bin/env bash
set -euo pipefail

source="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
live=/var/www/pestflow2-live
candidate="$(mktemp -d /var/www/pestflow2-candidate.XXXXXX)"
chmod 755 "$candidate"
cd "$source"
node --test tests/*.test.mjs
./node_modules/.bin/vite build --outDir "$candidate"
python3 scripts/audit-marketing.py "$candidate"

# Preserve assets for browsers holding HTML from the previous V2 release.
rsync -a --ignore-existing "$live/assets/" "$candidate/assets/"
swap() {
  python3 - "$live" "$candidate" <<'PY'
import ctypes, os, sys
libc = ctypes.CDLL(None, use_errno=True)
if libc.renameat2(-100, os.fsencode(sys.argv[1]), -100, os.fsencode(sys.argv[2]), 2):
    error = ctypes.get_errno()
    raise OSError(error, os.strerror(error))
PY
}
check_live() {
  local path="$1" marker="$2" body
  body="$(curl -fsSL --max-time 12 -H 'Cache-Control: no-cache' "https://pestflow.my$path")" &&
    [[ "$body" == *"$marker"* ]]
}
swap
if ! check_live / 'id="guides-title"' ||
   ! check_live /brand/ 'site-header' ||
   ! check_live /ms/perisian-kawalan-makhluk-perosak/ 'lang="ms-MY"' ||
   ! check_live /blog/pest-control-service-report-checklist/ 'service report checklist'; then
  swap
  printf 'Live checks failed; the previous release was restored.\n' >&2
  exit 1
fi
rollback="/var/www/pestflow2-releases/rollback-marketing-${candidate##*.}"
mv -T "$candidate" "$rollback"
printf 'Live V2: %s\nRollback: %s\n' "$live" "$rollback"
