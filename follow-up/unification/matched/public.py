"""Run Study 008 in fresh directories without updating its retained controls."""
import json
import os
import runpy
import shutil
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
original = runpy.run_path(str(HERE.parent / "drivers/original/grade-dag.py"))
g = original["g"]
g.WORK = Path(tempfile.mkdtemp(prefix="matched-scb-"))
os.environ.update(g.grader_env())


def calibrate(keys):
    def check(key):
        problem, number, kind = key.split("/")
        grade = g.control_job((problem, int(number), kind))
        if not grade["valid"]:
            raise RuntimeError((key, grade["error"], str(g.WORK)))
        exceptions = {k: v for k, v in grade["tests"].items()
                      if (v != "passed" if kind == "reference" else v == "passed")}
        old = controls[key]
        if exceptions != old["exceptions"] or grade["collected"] != old["collected"]:
            raise ValueError((key, exceptions, old["exceptions"]))
        print(key, grade["collected"], exceptions, flush=True)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(check, keys))


def evaluate(source, problem, number, directory):
    snapshot = directory / "snapshot"
    shutil.copytree(source, snapshot, ignore=lambda root, names: [
        n for n in names if n in g.IGNORE or (Path(root) / n).is_symlink()])
    score = g.grade(snapshot, directory / "grade", problem, number, quality=True)
    tests = score["tests"]
    if (not score["valid"] or score["collected"] != len(tests)
            or len(tests) != controls[f"{problem}/{number}/reference"]["collected"]
            or not set(tests.values()) <= {"passed", "failed", "skipped"}
            or score["metrics"]["passed_tests"] != list(tests.values()).count("passed")
            or "quality" not in score):
        raise ValueError(f"Invalid checkpoint grade in {directory}")
    if number > 1:
        previous = g.grade(snapshot, directory / "earlier", problem, number - 1)
        if not previous["valid"]:
            raise ValueError("Could not recheck earlier requirements")
        score["earlier"] = previous["tests"]
    return score


def replay(row):
    directory = g.WORK / row["run"]
    suffix = f"fixtures/{row['run']}/repo/"
    with ZipFile(kept / "2026-12-07-release-qualification.zip") as archive:
        roots = {n.split(suffix)[0] for n in archive.namelist() if suffix in n}
        if len(roots) != 1:
            raise ValueError((row["run"], roots))
        prefix = roots.pop() + suffix
        for name in archive.namelist():
            if name.startswith(prefix) and name[len(prefix):].split("/")[0] not in g.IGNORE:
                archive.extract(name, directory)
    grade = evaluate(directory / prefix, "dag_execution", 1, directory)
    passed = {k for k, v in grade["tests"].items() if v == "passed"}
    if passed != set(row["namedPassed"]):
        raise ValueError((row["run"], passed.symmetric_difference(row["namedPassed"])))
    print(row["run"], len(passed), flush=True)


if __name__ == "__main__":
    kept = HERE.parents[2] / "kept-data"
    controls = json.loads((g.MATERIAL / "controls.json").read_text())
    action, *args = sys.argv[1:]
    print(g.WORK, flush=True)
    if action == "controls":
        calibrate(list(controls))
    elif action == "probe":
        calibrate(["dag_execution/1/empty"])
    elif action == "replay":
        report = json.loads((kept / "2026-12-07-release-coding-follow-up.json").read_text())
        with ThreadPoolExecutor(2) as pool:
            list(pool.map(replay, report["publicCoding"]["rows"]))
    elif action == "dag":
        runpy.run_path(str(HERE.parent / "drivers/public-grade.py"))["run"](*map(Path, args))
    elif action == "grade":
        source, problem, checkpoint, output = args
        result = evaluate(Path(source), problem, int(checkpoint), g.WORK)
        shutil.copytree(g.WORK, output)
    else:
        raise ValueError(action)
