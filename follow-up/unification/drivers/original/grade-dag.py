"""Official SlopCodeBench grade for each saved DAG submission in this folder. Follows private/luna-fyld-109/grade.py."""
import ast, hashlib, json, os, shutil, sys, tempfile, time, tokenize, zipfile
from pathlib import Path
from importlib.util import module_from_spec, spec_from_file_location

ROOT = Path('/mnt/c/Users/james/Documents/TaskSystemAudabilityHarness')
HERE = Path(__file__).resolve().parent
STUDY = ROOT / 'private/claude-day-benchmark/follow-up/study-009'
sys.path.insert(0, str(STUDY.parent / 'study-008'))
import scbench_grade as g

spec = spec_from_file_location('normalized_replay', STUDY / 'public-replay.py')
replay = module_from_spec(spec); spec.loader.exec_module(replay)
rawroot = Path('/mnt/c/tmp/h6')


def linux_path(win):
    normalized = win.replace('\\', '/')
    assert normalized.lower().startswith('c:/tmp/h6/fyld-release-')
    return Path('/mnt/c') / normalized[3:]


def summarize_source(src):
    files = []
    for f in sorted(src.rglob('*.py')):
        raw = f.read_bytes()
        with tokenize.open(f) as stream:
            text = stream.read()
        try:
            tree = ast.parse(text)
        except SyntaxError:
            tree = None
        files.append({'path': f.relative_to(src).as_posix(), 'lines': len(text.splitlines()), 'sha256': hashlib.sha256(raw).hexdigest(), 'parses': tree is not None,
                      'functions': None if tree is None else sum(isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)) for n in ast.walk(tree))})
    return files


def main():
    g.WORK = Path(tempfile.mkdtemp(prefix='fyld-release-grade-'))
    os.environ.update(g.grader_env())
    hist = replay.read(STUDY / 'public-replay.json')
    names = replay.canonical(rawroot / hist['run'], replay.read(STUDY / 'four-protocol.json'))
    for receipt in sorted(HERE.glob('dag-*-[0-9].json')):
        label = receipt.stem
        target = HERE / ('grade-' + label + '.json')
        if target.exists():
            continue
        row = replay.read(receipt)
        assert row['roles']['worker']['model'] == 'gpt-6-luna'
        source = linux_path(row['repo']); snap = g.WORK / label / 'source'
        shutil.copytree(source, snap, ignore=lambda folder, items: [n for n in items if n in g.IGNORE or n in {'.git', '.venv'} or (Path(folder) / n).is_symlink()])
        snapshot_hash = replay.snapshot_hash(snap)
        with zipfile.ZipFile(HERE / ('source-' + label + '.zip'), 'x', compression=zipfile.ZIP_DEFLATED) as z:
            for f in sorted(snap.rglob('*')):
                if f.is_file():
                    z.write(f, f.relative_to(snap))
        start = time.monotonic(); r = g.grade(snap, g.WORK / label / 'grade', 'dag_execution', 1, quality=True)
        r.update(snapshotSha256=snapshot_hash, graderSeconds=round(time.monotonic() - start, 3), pythonFiles=summarize_source(snap))
        g.save(target, r)
        results = replay.outcomes(target, names)
        passed = sorted(n for n, v in results.items() if v == 'passed') if isinstance(results, dict) else None
        if passed is not None:
            g.save(HERE / ('named-' + label + '.json'), {'passed': passed, 'total': len(results)})
        print(label, r['metrics']['passed_tests'], len(results), 'seconds', r['graderSeconds'], 'quality', r.get('qualityError', 'available'), flush=True)


if __name__ == '__main__':
    main()
