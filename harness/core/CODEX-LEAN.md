# Fyld lean Codex profile

`T` means `node "{{TASK_CLI}}"` in the project directory.{{IMPLEMENTATION_SKILLS}}

For one coding change, call `T begin "<title>" --files <paths> --goal "<outcome>" --plan "<steps>"` before editing a second code file. A one-file change needs no record. Begin and read files in the same turn. If scope grows, use `T files add <path>`. Use `T finish --checked "<command> -> <result>" --left "<remaining work>"`. For ordered jobs, handoffs, owner holds or dependencies, run `T queue --help` or read `{{QUEUE_GUIDE}}`. When the owner asks to see the order and wait, save the plan with `T queue goal`, run `T queue pause "<owner's words>"` and show `T queue` before replying. Start no job until the owner's go. A steering chat uses `T queue add` and `T queue steer "<owner words>" --change "<what changed>"`. A worker joins with `T begin --from <id> --files <paths>`.

Reuse existing code and tests. Add a public module only for a production caller or a specific independent use. Keep code files within 800 lines. Cover each new branch, loop or parser with a test from the contract. Explain why in comments.

When later code needs an output, copy it to the kept-data folder named in the project README. If none is named, use `kept-data/`, name it in the README and mention it in Left over. Point the caller at the copy. Add its path, SHA-256, producing command and reader to `MANIFEST.md` there. Keep each version. Ask before deleting other run outputs.

Use plain words, one idea per sentence and measured numbers. End with four lines headed Changed, Checked, Left over and Record. Give the actual test result, remaining work and record path or commit. Leave other sessions' records to their owners.
