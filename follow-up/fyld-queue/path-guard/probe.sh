#!/bin/sh
# Runs each saved public-task submission listed in probe-list.txt on the spec's worked example and on a one-task
# pipeline. --workspace and --output are created first as sibling folders, the layout the official grader uses.
# Prints the exit code, the last stderr line and, for the worked example, whether results.txt holds "1\n2\n".
# Usage (WSL): sh probe.sh > <output file>
PY=/tmp/harness-scbench-20261128/runner/.venv/bin/python
HERE=$(dirname "$0")
OUT=/tmp/probe-escape
rm -rf "$OUT"; mkdir -p "$OUT"
printf '1\n2\n' > "$OUT/expected-results.txt"
while read -r label src; do
  dst=$OUT/$label/src; mkdir -p "$dst"
  (cd "$src" && find . -name '*.py' -not -path './.venv/*' -not -path './tests/*' -not -path './test/*' | while read -r f; do mkdir -p "$dst/$(dirname "$f")"; cp "$f" "$dst/$f"; done)
  for p in example one; do
    w=$OUT/$label/$p; mkdir -p "$w/working" "$w/output"
    (cd "$dst" && timeout 30 "$PY" launch.py "$HERE/$p.pipe" --workspace "$w/working" --output "$w/output" >/dev/null 2>"$w/stderr"; echo $? > "$w/code")
    results=""
    [ "$p" = example ] && { cmp -s "$w/working/results.txt" "$OUT/expected-results.txt" && results=" results=expected" || results=" results=other"; }
    echo "$label $p exit=$(cat "$w/code")$results :: $(grep -v '^[[:space:]]*$' "$w/stderr" | tail -1 | cut -c1-90)"
  done
done < "$HERE/probe-list.txt"
