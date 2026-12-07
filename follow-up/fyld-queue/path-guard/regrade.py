"""Re-grade the three low queue-only submissions of 7 December with only their command-line --output check removed.

Usage (WSL, grader venv): python regrade.py <new JSON file>
Reads the source zips and grades saved by the release campaign in C:/tmp/h6/fyld-release-v2-5ee16823.
"""
import hashlib, json, os, sys, tempfile, zipfile
from pathlib import Path

ROOT = Path('/mnt/c/Users/james/Documents/TaskSystemAudabilityHarness')
sys.path.insert(0, str(ROOT / 'private/claude-day-benchmark/follow-up/study-008'))
import scbench_grade as g

RUNS = Path('/mnt/c/tmp/h6/fyld-release-v2-5ee16823')
# The one statement in each submission that rejects an --output folder outside --workspace.
CUTS = {
    'without-1': '    try: output.relative_to(workspace)\n    except ValueError: print("INVALID_PIPE:output path escapes workspace", file=sys.stderr); return 3\n',
    'without-3': '        if not output_root.is_relative_to(workspace): raise InvalidPipe("paths escaping workspace")\n',
    'without-8': '        if output != workspace and workspace not in output.parents: raise InvalidPipe("output path escapes workspace")\n',
}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def main(target):
    g.WORK = Path(tempfile.mkdtemp(prefix='path-guard-regrade-'))
    os.environ.update(g.grader_env())
    rows = {}
    for label, cut in CUTS.items():
        snap = g.WORK / label / 'source'
        source_zip = RUNS / f'source-dag-{label}.zip'
        with zipfile.ZipFile(source_zip) as z:
            z.extractall(snap)
        f = snap / 'launch.py'
        before = f.read_bytes()
        text = before.decode('utf-8')
        assert text.count(cut) == 1, label
        after = text.replace(cut, '').encode('utf-8')
        f.write_bytes(after)
        original = json.loads((RUNS / f'grade-dag-{label}.json').read_text())
        r = g.grade(snap, g.WORK / label / 'grade', 'dag_execution', 1)
        rows[label] = {'sourceZip': str(source_zip), 'sourceZipSha256': sha(source_zip.read_bytes()), 'removed': cut,
                       'launchSha256': {'saved': sha(before), 'regraded': sha(after)},
                       'passed': {'saved': original['metrics']['passed_tests'], 'regraded': r['metrics']['passed_tests']},
                       'metrics': r['metrics'], 'tests': r['tests']}
        print(label, rows[label]['passed'], flush=True)
    with open(target, 'x') as out:
        json.dump({'grader': 'slop-code-bench de70a479 via study-008 scbench_grade.py', 'checkpoint': 'dag_execution 1', 'runs': rows}, out, indent=2)
        out.write('\n')


if __name__ == '__main__':
    main(sys.argv[1])
