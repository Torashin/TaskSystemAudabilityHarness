import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent


class CompareJobsTest(unittest.TestCase):
    def test_grades_each_line_of_the_worked_example(self):
        expected = HERE / "jobs.jsonl"
        rows = [json.loads(line) for line in expected.read_text().splitlines()]
        for row in rows:
            row["duration"] = 0.025
        complete = "\n".join(json.dumps(row, sort_keys=True) for row in rows)
        cases = [
            (None, "missing"),
            (complete, "expected"),
            (complete.replace(r'"hello\n"', r'"hello\n\n"'), "other(line=2)"),
            (complete.rsplit("\n", 1)[0], "other(records=4)"),
            ("{", "invalid"),
            ("[]", "invalid"),
        ]
        with tempfile.TemporaryDirectory() as folder:
            actual = Path(folder) / "jobs.jsonl"
            for content, result in cases:
                with self.subTest(result=result):
                    if content is not None:
                        actual.write_text(content, encoding="utf-8")
                    output = subprocess.check_output(
                        [sys.executable, HERE / "compare-jobs.py", expected, actual], text=True
                    )
                    self.assertEqual(output.strip(), result)

    @unittest.skipUnless(sys.platform == "linux", "the submission probe uses Linux tools")
    def test_submission_cannot_consume_the_next_entry(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for label, source in (("first", "import sys\nassert not sys.stdin.read()\n"), ("second", "pass\n")):
                (root / label).mkdir()
                (root / label / "launch.py").write_text(source)
            manifest = root / "list"
            manifest.write_text(f"first {root / 'first'}\nsecond {root / 'second'}\n")
            output = subprocess.check_output(
                ["sh", HERE / "probe.sh", manifest], text=True, env={**os.environ, "PROBE_PYTHON": sys.executable}
            )
            runs = [line.split()[:3] for line in output.splitlines()]
            expected = [[label, case, "exit=0"] for label in ("first", "second") for case in ("example", "one")]
            self.assertEqual(runs, expected)


if __name__ == "__main__":
    unittest.main()
