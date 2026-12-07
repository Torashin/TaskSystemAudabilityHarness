"""Compare the example's ordered JSON records, ignoring the measured duration."""

import json
import sys
from pathlib import Path


def records(path):
    rows = []
    with path.open(encoding="utf-8") as source:
        for number, line in enumerate(source, 1):
            row = json.loads(line)
            if not isinstance(row, dict):
                raise ValueError(f"expected a JSON object on line {number}")
            row.pop("duration", None)
            rows.append(json.dumps(row, sort_keys=True))
    return rows


def compare(expected, actual):
    wanted = records(expected)
    if not actual.is_file():
        return "missing"
    try:
        got = records(actual)
    except ValueError:
        return "invalid"
    for number, (left, right) in enumerate(zip(wanted, got), 1):
        if left != right:
            return f"other(line={number})"
    return "expected" if len(got) == len(wanted) else f"other(records={len(got)})"


if __name__ == "__main__":
    print(compare(*map(Path, sys.argv[1:])))
