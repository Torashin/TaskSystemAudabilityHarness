"""Build the offline cost comparison from pinned native receipts and event streams."""

import argparse
import hashlib
import json
import re
import zipfile
from contextlib import ExitStack
from pathlib import Path

from capability_catalog import ACTIONS, CATALOG, GRADED_ACTIONS, METRICS, MINUTE_NOTES, OWNER, PROFILES, QUEUE, SHORT, WORKLOADS

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
STUDIES = ROOT / "private/claude-day-benchmark/follow-up"
ARCHIVES = {
    "historical": ("private/claude-day-benchmark/private/study8-evidence.zip",
                   "e74653d93281b646e4bdd8e6e5fa4506aae79803a0eca5c5972c4c75f5cbe105"),
    "minute": ("private/fyld-queue-native-20261129.zip",
               "7d575ed2dbd9bc9db78ff513e6a3f2c778c035405d361b062d02d57aa93b54c7"),
    "followups": ("private/fyld-queue-followups-20261129.zip",
                  "addd50ae2e9eb742aeec0a3944e817e73e1ca7456a9dc2d73e14f2d39c738880"),
}
NATIVE_KEYS = ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens")
ARMS = {"stock": "stock", "everyday": "deployed", "candidate": "frozen", "superpowers-windows": "superpowers"}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def runs():
    for row in read_json(HERE / "comparison.json")["rows"]:
        profile = row["setup"]
        key = f"r{row['repeat']}-{profile}"
        yield ("minute", profile, key, row["repeat"], "minute", f"private-receipts/{key}/receipt.json",
               row["nativeReceiptSha256"], row["revision"], f"{row['hidden']}/{row['outOf']} hidden",
               {"finished": row["success"], "committed": row["committedHandoff"],
                "graded": {"Committed handoff": row["committedHandoff"],
                           "Adopted queue item committed": row["adoptionCommitted"],
                           "Public passes on final source": row["greenMarkersOnFinalSource"]}})
    for row in read_json(STUDIES / "study-009/results.json")["rows"]:
        workload = {"medium": "cache", "queued-edits": "queue", "scbench": "dag"}[row["condition"]]
        folder = "public" if workload == "dag" else "custom"
        graded = {}
        if row["faults"]:
            fault, source, handover = row["faults"], row["source"], row["handover"]
            graded = {"Seeded defects caught": f"{fault['detected']}/{fault['total']}",
                      "Unsound test files": fault["unsoundFiles"], "Source lines added": source["added"],
                      "New production duplicate blocks": source["duplicateBlocks"],
                      "Fresh reader citations": f"{handover['correct']}/{handover['total']}",
                      "Fresh reader clarity (out of 5)": row["clarity"]}
        if row["plan"] is not None:
            graded.update({"Plan saved before release": row["plan"], "First source edits in order": " → ".join(row["order"])})
        yield (workload, ARMS[row["arm"]], row["id"], 1, "historical",
               f"four-way/{folder}/receipts/{row['id']}.json", row["receiptSha256"], row["revision"],
               f"{row['checks']['passed']}/{row['checks']['total']} checks", {"graded": graded})
    for row in read_json(STUDIES / "study-008/results.json")["live"]["cases"]:
        if row["condition"] != "queue":
            continue
        controls = {k: [v, row["queue"]["details"][k]["reason"]] for k, v in row["queue"]["checkpoints"].items()}
        score = sum(val[0] == "passed" for val in controls.values())
        yield ("owner", {"Stock": "stock", "Deployed": "deployed", "Superpowers": "superpowers"}[row["arm"]],
               row["id"], 1, "historical", f"study8-day-20261129/receipts/{row['id']}.json",
               row["receiptSha256"], None, f"{score}/12 controls", {"controls": controls, "graded": {
                   "Verified and cited research results": f"{row['queue']['verified']}/{row['queue']['results']}",
                   "Independent numerical results": row["queue"]["numerical"], "Starts in the owner session": row["queue"]["ownerStarts"]}})
    for name, workload in [("worker-brief", "dispatch"), ("claim-hint", "hint")]:
        meta = read_json(HERE / (name + ".json"))
        for row in meta["rows"]:
            if workload == "dispatch":
                member = "dispatch/" + row["receipt"]
                profile, revision, grade = row["profile"], meta["candidate"], row["grade"]
                detail = {"finished": row["turnComplete"], "committed": grade["committedHandoff"]}
            else:
                member = f"hint/private-receipts/r{row['repeat']}-revised/receipt.json"
                profile, revision, grade = "hint", meta["pin"], row["grade"]
                detail = {"finished": row["turnComplete"], "committed": grade["committedHandoff"]}
            detail["graded"] = {"Committed handoff": grade["committedHandoff"],
                                "Receipt binds source and test": grade.get("inputBoundReceipt", grade.get("hashedReceipt")),
                                "Public passes on final source": grade.get("passesOnFinalSource", grade.get("markerGreensOnFinalSource"))}
            key = f"{workload}/{Path(member).parent.name}"
            yield (workload, profile, key, row.get("repeat", 1), "followups", member, row["receiptSha256"],
                   revision, f"{grade['hidden']}/4 hidden", detail)


def path_action(path, writing):
    path = path.lower().replace("\\", "/")
    if "skill.md" in path or "/task-system/" in "/" + path:
        return "docs"
    if "result" in path or "task_list/checks" in path or "task_list/done" in path:
        return "proof"
    if "task_list" in path or "handover" in path or "handoff" in path:
        return "handoff" if writing else "board"
    if not writing:
        return "repo"
    if re.search(r"test|spec|check\.[cm]?js", path):
        return "test"
    if re.search(r"\.(py|[cm]?js|ts|ya?ml|json|toml)$", path):
        return "edit"
    return "ops"


def tool_actions(tool):
    name, args = tool["name"].lower(), tool.get("input") or {}
    if name in ("edit", "write", "read", "notebookedit"):
        return {path_action(args.get("file_path", args.get("notebook_path", "")), name != "read")}
    if name in ("glob", "grep"):
        return {path_action(args.get("path", ""), False)}
    if name in ("skill", "toolsearch"):
        return {"docs"}
    if name not in ("bash", "powershell"):
        return {"ops"}
    cmd = args.get("command", "").lower().replace("\\", "/")
    # Cited commands and commit messages describe past work, not fresh checks.
    cmd = re.sub(r"""(?:--checked|--summary|--left|--goal|--plan|-m)\s+(?:"[^"]*"|'[^']*')""", "", cmd)
    tags = set()
    if re.search(r"\bgit(?:\.exe)?\s+(?:-c\s+\S+\s+)*[a-z]", cmd):
        tags.add("git")
    if re.search(r"\bfinish\b[^;\n]*--run\b", cmd):
        tags.add("verify")
        cmd = re.sub(r"(--run)\s+[^;\n]+", r"\1", cmd)
    elif re.search(r'(?:task\.js["\x27)]*|\$t)\s+finish\b', cmd):
        tags.add("close")
    if re.search(r'(?:task\.js["\x27)]*|\$t)\s+(?:begin|files add)\b', cmd):
        tags.add("claim")
    if re.search(r"\bqueue\s+(?:add|plan|release|hold|steer|skip|note|goal|cancel|reorder)\b", cmd):
        tags.add("plan")
    if re.search(r"\bqueue\s+(?:status|page|list)\b", cmd):
        tags.add("board")
    if re.search(r"(?:--help|skill\.md|select-string[^\n;]*(?:lean|queue|task)\.js)", cmd):
        tags.add("docs")
    if re.search(r"\b(?:pytest|npm\s+test|node\s+--test|node\s+[^\s;&|]*(?:test|check)[^\s;&|]*|python(?:3)?\s+-m\s+(?:pytest|unittest))\b", cmd):
        tags.add("check")
    for match in re.finditer(r'\b(get-content|cat|set-content|out-file)\s+(?:-literalpath\s+|-path\s+)?["\x27]?([^\s;&|"\'<>]+)', cmd):
        tags.add(path_action(match[2], match[1] in ("set-content", "out-file")))
    if re.search(r"\b(?:get-childitem|ls|find|rg|pwd|dir)\b", cmd) and not tags:
        tags.add("repo")
    return tags or {"ops"}


def collect(events, messages, proc, seen):
    tags = {m["uuid"]: m["tag"] for m in messages if m.get("uuid")}
    window = None
    for event in events:
        if event.get("type") == "user" and event.get("uuid") in tags:
            window = tags[event["uuid"]]
        if event.get("type") != "assistant":
            continue
        msg = event.get("message")
        if not isinstance(msg, dict) or not msg.get("id") or not msg.get("usage"):
            continue
        request = seen.setdefault(msg["id"], {"proc": proc, "window": window, "v": [0]*4, "tools": {}})
        vals = [msg["usage"].get(key, 0) or 0 for key in NATIVE_KEYS]
        request["v"] = list(map(max, request["v"], vals))
        for block in msg.get("content", []):
            if block.get("type") == "tool_use":
                request["tools"][block["id"]] = block


def residual(native, observed):
    rest = [native[k] - sum(v[i] for v in observed) for i, k in enumerate(METRICS)]
    if min(rest) < 0 or sum(native[k] for k in METRICS) != native["total"]:
        raise ValueError("The native meter and fragment totals disagree")
    return rest


def reviewed_queue():
    reviewed = {}
    meta = read_json(STUDIES / "study-009/GPT-6-queue-actions.json")
    if meta["archiveSha256"] != ARCHIVES["historical"][1]:
        raise ValueError("Queue annotations refer to different traces")
    for arm, roles in QUEUE.items():
        for role, tag_sequence in roles.items():
            rows = meta["arms"][arm]["roles"][role]["requests"]
            for row, tags in zip(rows, tag_sequence.split(), strict=True):
                reviewed[row["messageId"]] = (tags.split("+"), row["observedAction"])
    return reviewed


def earlier_fixtures():
    source = read_json(STUDIES / "study-008/results.json")
    fixtures = []
    for cohort, rows in [("Earlier three-profile comparison", source["historical"]["cases"]),
                         ("Later foreground delivery", source["live"]["cases"])]:
        for row in rows:
            if cohort == "Later foreground delivery" and row["condition"] != "delivery":
                continue
            u = row["usage"]
            fixtures.append(dict(cohort=cohort, case=row["condition"], id=row["id"], profile=row["arm"],
                                 complete=u["complete"], tokens=[u[k] for k in METRICS],
                                 passed=row["accepted"], usd=u["usd"] if u["complete"] else None))
    return fixtures


def trace_run(spec, archives, reviewed):
    workload, profile, key, repeat, archive, member, digest, revision, grade, detail = spec
    z = archives[archive]
    raw = z.read(member)
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f"Receipt checksum failed: {member}")
    receipt = json.loads(raw)
    folder = (member.split("/receipts/")[0] + "/events/" + key
              if archive == "historical" else member.rsplit("/", 1)[0])
    usage = receipt["usage"]
    result = dict(id=key, workload=workload, profile=profile, repeat=repeat, grade=grade,
                  revision=revision or receipt["sessions"]["worker"].get("revision"),
                  archive=archive, receipt=member, digest=digest, events=folder, complete=usage["complete"],
                  usd=usage["costUsd"] if usage["complete"] else None, stop=receipt.get("stopReason"),
                  seconds=round(receipt.get("liveMs", receipt["elapsedSeconds"] * 1000)/1000, 3),
                  tokens=[usage["tokens"][k] for k in METRICS], **detail)
    requests = []
    for session in usage["sessions"]:
        seen = {}
        role = session["processes"][0]
        for proc in session["processes"]:
            events = (json.loads(line) for line in z.read(f"{folder}/{proc}.events.jsonl").splitlines() if line.strip())
            collect(events, receipt["sessions"][proc]["messages"], proc, seen)
        labels = SHORT.get(key)
        if labels and len(labels.split()) != len(seen):
            raise ValueError(f"Reviewed sequence length changed: {key}")
        for i, (message, req) in enumerate(seen.items()):
            tools = list(req["tools"].values())
            label = ""
            if workload == "queue":
                actions, label = reviewed[message]
            elif labels:
                actions = labels.split()[i].split("+")
                label = MINUTE_NOTES.get(key, {}).get(i + 1, "")
            else:
                actions = sorted(set().union(*(tool_actions(t) for t in tools))) if tools else ["reply"]
            if not set(actions) <= ACTIONS.keys():
                raise ValueError(f"Unknown action in {key}")
            requests.append(dict(role=role, process=req["proc"], n=i+1, id=message, window=req["window"],
                                 v=req["v"], actions=actions, label=label, tools=[t["name"] for t in tools]))
        rest = residual(session["tokens"], [req["v"] for req in seen.values()])
        if any(rest):
            requests.append(dict(role=role, process=None, n=None, id=None, window=None, v=rest,
                                 actions=["residual"], label="Difference from this native session meter", tools=[]))
    if [sum(req["v"][i] for req in requests) for i in range(4)] != result["tokens"]:
        raise ValueError(f"Native session totals do not reconcile: {key}")
    if workload == "minute":
        edits = [req["n"] for req in requests if "edit" in req["actions"]]
        if len(edits) != 1:
            raise ValueError(f"Expected one source edit in {key}")
        result["editRequest"] = edits[0]
    result["requests"] = requests
    return result


def build():
    reviewed = reviewed_queue()
    with ExitStack() as stack:
        archives = {}
        for name, (path, expected) in ARCHIVES.items():
            with (ROOT / path).open("rb") as f:
                if hashlib.file_digest(f, "sha256").hexdigest() != expected:
                    raise ValueError(f"Archive checksum failed: {path}")
            archives[name] = stack.enter_context(zipfile.ZipFile(ROOT / path))
        records = [trace_run(spec, archives, reviewed) for spec in runs()]
    return dict(workloads=WORKLOADS, profiles=PROFILES, actions=ACTIONS, metrics=METRICS, gradedActions=GRADED_ACTIONS,
                controls=OWNER, catalog=CATALOG, archives=ARCHIVES, runs=records,
                earlier=earlier_fixtures())


def rendered(data):
    packed = json.dumps(data, separators=(",", ":"), ensure_ascii=True, allow_nan=False)
    template = (HERE / "capability-view.tmpl").read_text(encoding="utf-8")
    if template.count("__BENCHMARK_DATA__") != 1:
        raise ValueError("Expected one data slot in the template")
    return {"capability-costs.json": packed + "\n",
            "capability-costs.html": template.replace("__BENCHMARK_DATA__", packed.replace("<", "\\u003c"))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify the saved outputs without writing")
    args = parser.parse_args()
    data = build()
    for name, content in rendered(data).items():
        path = HERE / name
        if args.check:
            if path.read_text(encoding="utf-8") != content:
                raise SystemExit(f"Out of date: {name}")
        else:
            path.write_text(content, encoding="utf-8", newline="\n")
    measured = sum(1 for r in data["runs"] for q in r["requests"] if q["id"])
    print(f"{len(data['runs'])} runs, {measured} traced requests; all native component totals reconciled")


if __name__ == "__main__":
    main()
