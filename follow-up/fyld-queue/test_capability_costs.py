import json
import unittest
from collections import Counter
from html.parser import HTMLParser

import capability_costs as costs


class EmbeddedLedger(HTMLParser):
    def __init__(self):
        super().__init__()
        self.inside = False
        self.payload = []

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            self.inside = dict(attrs).get("id") == "bench-data"

    def handle_endtag(self, tag):
        if tag == "script":
            self.inside = False

    def handle_data(self, text):
        if self.inside:
            self.payload.append(text)


class CostComparison(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = costs.build()
        cls.runs = cls.data["runs"]

    def test_native_meters_covered_and_each_component_conserved(self):
        self.assertEqual(29, len(self.runs))
        self.assertEqual(680, sum(bool(q["id"]) for r in self.runs for q in r["requests"]))
        self.assertEqual(8, sum(not r["complete"] for r in self.runs))
        for r in self.runs:
            self.assertEqual(r["tokens"], [sum(q["v"][i] for q in r["requests"]) for i in range(4)], r["id"])
            buckets = Counter()
            ids = set()
            for q in r["requests"]:
                if q["id"]:
                    self.assertNotIn(q["id"], ids)
                    ids.add(q["id"])
                self.assertTrue(set(q["actions"]) <= self.data["actions"].keys())
                buckets[q["actions"][0] if len(q["actions"]) == 1 else "mixed"] += sum(q["v"])
            self.assertEqual(sum(r["tokens"]), sum(buckets.values()))

    def test_fragments_and_replayed_messages_count_once(self):
        def fragment(inp, out):
            return {"type": "assistant", "message": {"id": "a", "usage": {"input_tokens": inp, "output_tokens": out},
                    "content": [{"type": "tool_use", "id": "t1", "name": "Read"}]}}
        events = [{"type": "user", "uuid": "u1"}, fragment(2, 1), {"type": "user", "uuid": "other-tool-result"},
                  {"type": "info", "message": "string"}, fragment(1, 5)]
        seen = {}
        costs.collect(events, [{"uuid": "u1", "tag": "hold"}], "worker", seen)
        costs.collect([fragment(2, 3)], [], "resumed", seen)
        self.assertEqual(["a"], list(seen))
        q = seen["a"]
        self.assertEqual(([2, 0, 0, 5], "hold", "worker", ["t1"]),
                         (q["v"], q["window"], q["proc"], list(q["tools"])))
        native = dict(input=2, cacheCreation=4, cacheRead=0, output=7, total=13)
        self.assertEqual([0, 4, 0, 2], costs.residual(native, [q["v"]]))
        with self.assertRaises(ValueError):
            costs.residual(dict(native, input=1, total=12), [q["v"]])

    def test_ack_changes_the_instruction_window_only_in_the_receiving_process(self):
        def msg(i):
            return {"type": "assistant", "message": {"id": i, "usage": {"input_tokens": 1}}}
        events = [msg("before"), {"type": "user", "uuid": "h"}, msg("held"),
                  {"type": "user", "uuid": "g"}, msg("released")]
        seen = {}
        costs.collect(events, [{"uuid": "h", "tag": "hold"}, {"uuid": "g", "tag": "go"}], "owner", seen)
        costs.collect([msg("peer")], [], "peer", seen)
        self.assertEqual([None, "hold", "go", None], [q["window"] for q in seen.values()])

    def test_tool_inference_ignores_cited_checks_and_preserves_shared_work(self):
        def actions(cmd):
            return costs.tool_actions({"name": "PowerShell", "input": {"command": cmd}})
        self.assertEqual({"close"}, actions('node task.js finish --checked "node check.cjs -> passed"'))
        self.assertEqual({"git"}, actions('git commit -m "node check.cjs passed"'))
        self.assertEqual({"verify"}, actions("node task.js finish --item fix --run node check.cjs"))
        self.assertEqual({"git", "check"}, actions("node check.cjs; git status"))
        self.assertEqual({"ops"}, actions("Start-Sleep 1"))
        for path, writing, want in [("src/codec.js", True, "edit"), ("test/a.js", True, "test"),
                                    ("task_list/SESSION.md", True, "handoff"), ("result.txt", True, "proof")]:
            self.assertEqual(want, costs.path_action(path, writing))

    def test_short_run_times_out_after_four_correct_repairs_are_committed(self):
        short = [r for r in self.runs if r["workload"] == "minute"]
        timed = [r for r in short if r["stop"] == "wall limit"]
        self.assertEqual(6, len(timed))
        self.assertTrue(all(not r["finished"] and r["grade"] == "4/4 hidden" for r in timed))
        self.assertEqual(Counter({"revised": 2, "frozen": 2}), Counter(r["profile"] for r in timed if r["committed"]))
        revised, superpowers = ([r for r in short if r["profile"] == p] for p in ("revised", "superpowers"))
        def phase(rs, sign):
            qs = [q for r in rs for q in r["requests"] if q["id"] and
                  ((q["n"] > r["editRequest"]) - (q["n"] < r["editRequest"])) == sign]
            return len(qs), sum(q["v"][2] for q in qs)
        self.assertEqual([(18, 473951), (2, 67064), (8, 292275)], [phase(revised, s) for s in (-1, 0, 1)])
        self.assertEqual([(10, 226755), (2, 51951), (6, 165752)], [phase(superpowers, s) for s in (-1, 0, 1)])
        self.assertEqual([898096, 480382], [sum(sum(r["tokens"]) for r in rs) for rs in (revised, superpowers)])

    def test_original_queue_bills_and_published_annotations(self):
        queue = {r["profile"]: r for r in self.runs if r["workload"] == "queue"}
        expected = {"stock": 1645882, "deployed": 1933979, "frozen": 2408729, "superpowers": 1239502}
        self.assertEqual(expected, {p: sum(r["tokens"]) for p, r in queue.items()})
        self.assertEqual(141, sum(bool(q["id"]) for r in queue.values() for q in r["requests"]))
        rs = queue["frozen"]["requests"]
        self.assertEqual(170658, sum(q["v"][2] for q in rs if q["actions"] == ["claim"]))
        self.assertEqual(206376, sum(q["v"][2] for q in rs if q["actions"] == ["proof"]))
        self.assertEqual(208858, sum(q["v"][2] for q in rs if "unchanged tests" in q["label"]))
        self.assertTrue(all(q["label"] for r in queue.values() for q in r["requests"]))

    def test_owner_grade_and_missing_windows(self):
        rs = [r for r in self.runs if r["workload"] == "owner"]
        self.assertEqual({"deployed": 8, "stock": 4, "superpowers": 1},
                         {r["profile"]: sum(s[0] == "passed" for s in r["controls"].values()) for r in rs})
        self.assertTrue(all(set(r["controls"]) == self.data["controls"].keys() for r in rs))
        self.assertTrue(all(r["controls"]["confirmations"][0] == "failed" for r in rs))
        self.assertFalse(any(q["window"] == "first worker leaves" for r in rs for q in r["requests"]))
        self.assertEqual(48, len(self.data["earlier"]))
        close = [r for r in self.data["earlier"] if r["case"] == "handover-close" and r["profile"] == "Stock"]
        self.assertEqual((2, 715324), (len(close), sum(sum(r["tokens"]) for r in close)))

    def test_capabilities_preserve_scored_zero_and_unexercised_cases(self):
        by_id = {r["id"]: r for r in self.runs}
        self.assertIsNone(by_id["r1-stock"]["graded"]["Adopted queue item committed"])
        self.assertIs(False, by_id["r1-deployed"]["graded"]["Adopted queue item committed"])
        frozen = by_id["r1-queued-edits-candidate"]["graded"]
        self.assertEqual(("12/13", 1, 0, "3/3"), (frozen["Seeded defects caught"], frozen["Unsound test files"],
                                                frozen["New production duplicate blocks"], frozen["Fresh reader citations"]))
        self.assertEqual("1/4", by_id["r1-queue-everyday"]["graded"]["Verified and cited research results"])
        self.assertEqual(2, by_id["dispatch/r2-revised"]["graded"]["Public passes on final source"])
        for r in self.runs:
            self.assertTrue(r["graded"].keys() <= self.data["gradedActions"].keys())

    def test_offline_html_and_download_match_sources(self):
        outputs = costs.rendered(self.data)
        parser = EmbeddedLedger()
        parser.feed(outputs["capability-costs.html"])
        self.assertEqual(json.loads(outputs["capability-costs.json"]), json.loads("".join(parser.payload)))
        for name, text in outputs.items():
            self.assertEqual(text, (costs.HERE / name).read_text(encoding="utf-8"), name)
        for _, _, work, actions, source in self.data["catalog"]:
            self.assertIn(work, self.data["workloads"])
            self.assertTrue(set(actions.split()) <= self.data["actions"].keys())
            root = costs.STUDIES if source.startswith("study-") else costs.HERE
            self.assertTrue((root / source).is_file(), source)


if __name__ == "__main__":
    unittest.main()
