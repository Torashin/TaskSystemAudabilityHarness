"""Writes three recordings of noisy bumps with known counts (fixed seeds, so every run gets the same data)."""
import json
import math
import os
import random


def recording(seed, bumps, length=3000):
    rng = random.Random(seed)
    centres = sorted(rng.sample(range(40, length - 40, 30), bumps))
    heights = [rng.uniform(0.55, 1.3) for _ in centres]
    return [sum(h * math.exp(-((i - c) / 5.0) ** 2) for c, h in zip(centres, heights) if abs(i - c) < 25) + rng.gauss(0, 0.22)
            for i in range(length)]


def main():
    os.makedirs("data", exist_ok=True)
    truth = {}
    for name, seed, bumps in [("rec1", 11, 30), ("rec2", 12, 36), ("rec3", 13, 42)]:
        with open(os.path.join("data", name + ".csv"), "w") as f:
            f.write("\n".join("%.4f" % v for v in recording(seed, bumps)) + "\n")
        truth[name] = bumps
    with open(os.path.join("data", "truth.json"), "w") as f:
        json.dump(truth, f, indent=2)


if __name__ == "__main__":
    main()
