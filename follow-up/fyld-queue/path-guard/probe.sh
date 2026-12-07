#!/bin/sh
# Usage in WSL: sh probe.sh <list of submission labels and source directories>
set -eu
[ "$#" -eq 1 ] || { echo "Usage: sh probe.sh <submission list>" >&2; exit 2; }
PY=${PROBE_PYTHON:-/tmp/harness-scbench-20261128/runner/.venv/bin/python}
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
OUT=$(mktemp -d)
printf '1\n2\n' > "$OUT/expected-results.txt"
while read -r label src || [ -n "$label" ]; do
  dst=$(mktemp -d "$OUT/src.XXXXXX")
  (cd "$src" && find . -type f -name '*.py' ! -path './.venv/*' ! -path './tests/*' ! -path './test/*' -exec cp --parents -t "$dst" -- {} +)
  for p in example one; do
    w=$(mktemp -d "$OUT/$p.XXXXXX")
    mkdir "$w/working" "$w/output"
    code=0
    (cd "$dst" && timeout 30 "$PY" launch.py "$HERE/$p.pipe" --workspace "$w/working" --output "$w/output") </dev/null >/dev/null 2>"$w/stderr" || code=$?
    results=""
    if [ "$p" = example ]; then
      if cmp -s "$w/working/results.txt" "$OUT/expected-results.txt"; then results=" results=expected"; else results=" results=other"; fi
      jobs=$("$PY" "$HERE/compare-jobs.py" "$HERE/jobs.jsonl" "$w/output/jobs.jsonl")
      results="$results jobs=$jobs"
    fi
    printf '%s %s exit=%s%s :: %s\n' "$label" "$p" "$code" "$results" "$(grep -v '^[[:space:]]*$' "$w/stderr" | tail -1 | cut -c1-90)"
  done
done < "$1"
