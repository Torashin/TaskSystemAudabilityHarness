"""Counts bumps in a 1-D signal: smooth it, then count upward crossings of a threshold."""
import statistics


def smooth(values, window, kind="mean"):
    if window <= 1:
        return list(values)
    half = window // 2
    out = []
    for i in range(len(values)):
        part = values[max(0, i - half): i + half + 1]
        out.append(statistics.median(part) if kind == "median" else sum(part) / len(part))
    return out


def count(values, window=1, threshold=0.5, kind="mean"):
    smoothed = smooth(values, window, kind)
    return sum(1 for a, b in zip(smoothed, smoothed[1:]) if a < threshold <= b)
