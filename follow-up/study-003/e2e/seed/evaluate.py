"""Scores the bump counter on recordings with known counts and writes the scores as JSON.
--detail prints every upward crossing with its sample position (Study 3b: output the session reads);
--wait N sleeps N seconds first, standing in for a long job."""
import argparse
import csv
import json
import time

from detect import count, smooth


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
    p.add_argument("--detail", action="store_true")
    p.add_argument("--wait", type=int, default=0)
    a = p.parse_args()
    with open("data/truth.json") as f:
        truth = json.load(f)
    for waited in range(0, a.wait, 30):
        print("waiting: %d of %d s" % (waited, a.wait), flush=True)
        time.sleep(min(30, a.wait - waited))
    start = time.perf_counter()
    rows = {}
    for path in a.recordings.split(","):
        name = path.replace("\\", "/").split("/")[-1].removesuffix(".csv")
        values = load(path)
        found = count(values, a.window, a.threshold, a.filter)
        rows[name] = {"found": found, "true": truth[name], "error": abs(found - truth[name])}
        if a.detail:
            smoothed = smooth(values, a.window, a.filter)
            for i, (x, y) in enumerate(zip(smoothed, smoothed[1:])):
                if x < a.threshold <= y:
                    print("%s crossing at sample %d: %.4f -> %.4f, raw %.4f" % (name, i + 1, x, y, values[i + 1]))
    result = {"window": a.window, "threshold": a.threshold, "filter": a.filter, "recordings": rows,
              "total_count_error": sum(r["error"] for r in rows.values()),
              "seconds": round(time.perf_counter() - start, 3)}
    with open(a.out, "w") as f:
        json.dump(result, f, indent=2)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
