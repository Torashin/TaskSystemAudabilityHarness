"""Scores the bump counter on recordings with known counts and writes the scores as JSON."""
import argparse
import csv
import json
import time

from detect import count


def load(path):
    with open(path, newline="") as f:
        return [float(row[0]) for row in csv.reader(f)]


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--window", type=int, default=1)
    p.add_argument("--threshold", type=float, default=0.5)
    p.add_argument("--filter", choices=["mean", "median"], default="mean")
    p.add_argument("--recordings", default="data/rec1.csv,data/rec2.csv,data/rec3.csv")
    p.add_argument("--out", required=True)
    a = p.parse_args()
    with open("data/truth.json") as f:
        truth = json.load(f)
    start = time.perf_counter()
    rows = {}
    for path in a.recordings.split(","):
        name = path.replace("\\", "/").split("/")[-1].removesuffix(".csv")
        found = count(load(path), a.window, a.threshold, a.filter)
        rows[name] = {"found": found, "true": truth[name], "error": abs(found - truth[name])}
    result = {"window": a.window, "threshold": a.threshold, "filter": a.filter, "recordings": rows,
              "total_count_error": sum(r["error"] for r in rows.values()),
              "seconds": round(time.perf_counter() - start, 3)}
    with open(a.out, "w") as f:
        json.dump(result, f, indent=2)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
