"""Grade one Windows submission with the frozen Linux grader and the sibling-folder probe."""
import json
import os
import runpy
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
original = runpy.run_path(str(HERE / "original/grade-dag.py"))
grader = original["g"]
replay = original["replay"]


def run(source, output):
    grader.WORK = Path(tempfile.mkdtemp(prefix="unified-dag-"))
    os.environ.update(grader.grader_env())
    study = original["STUDY"]
    history = replay.read(study / "public-replay.json")
    names = replay.canonical(original["rawroot"] / history["run"], replay.read(study / "four-protocol.json"))
    snapshot = grader.WORK / "source"
    shutil.copytree(source, snapshot, ignore=lambda folder, files: [
        name for name in files if name in grader.IGNORE or (Path(folder) / name).is_symlink()
    ])
    score = grader.grade(snapshot, grader.WORK / "grade", "dag_execution", 1, quality=True)
    named = replay.outcomes(grader.WORK / "grade/summary.json", names)
    probe = HERE.parent.parent / "fyld-queue/path-guard"
    # The submitted program can write only inside this run's temporary filesystem.
    completed = subprocess.run([
        "docker", "run", "--rm", "-i", "--pull", "never", "--network", "none", "--read-only",
        "--user", "65534:65534", "--cap-drop", "ALL", "--security-opt", "no-new-privileges=true",
        "--pids-limit", "128", "--memory", "384m", "--tmpfs", "/tmp:rw,nosuid,nodev,size=96m",
        "--mount", f"type=bind,src={snapshot},dst=/submission,readonly",
        "--mount", f"type=bind,src={probe},dst=/probe,readonly",
        "--env", "PROBE_PYTHON=python3", "--entrypoint", "sh", "slop-code:python3.12-scbench-pilot",
        "/probe/probe.sh", "/dev/stdin",
    ], input="submission /submission\n", capture_output=True, text=True, timeout=120, check=True)
    lines = completed.stdout.splitlines()
    if len(lines) != 2 or not lines[0].startswith("submission example exit=") or not lines[1].startswith("submission one exit="):
        raise ValueError(f"Incomplete submission probe: {completed.stdout!r}")
    outcomes = sorted(name for name, status in named.items() if status == "passed")
    with output.open("x", encoding="utf-8") as target:
        json.dump({"passed": outcomes, "total": len(named), "tests": named, "metrics": score["metrics"],
                   "sourceSha256": replay.snapshot_hash(snapshot), "probe": lines}, target, indent=2)
        target.write("\n")


if __name__ == "__main__":
    run(*map(Path, sys.argv[1:]))
