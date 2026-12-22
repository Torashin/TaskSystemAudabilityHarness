# Rules for the open record

`finish` records copies of 6 or more lines between tests. A copy involving production code or growth over 800 lines blocks closure. Archived or vendored paths listed in `.harness-ignore` at the top folder (`.gitignore` patterns) are listed in Files but not judged.

`begin` writes Goal and Plan. `finish` runs the end-of-task checks and writes Files (what changed), Checked (your command and result, then duplicate blocks, complexity share, dead code and prose patterns) and Left over, then moves the record to `done/`. It prints only what needs attention; the record keeps every figure. `--checked` names a check you ran and what it showed; if the change has nothing to test, write `--checked "no test exists: <why>"`. "Not run" is not a check. For a document, research or setup change, name the evidence check instead: a comparison with the source, a read-back of the saved file, a hash match or a reviewer pass, for example --checked "compared section 4 with parts list rev C -> 3 part numbers match". If the work needs a file you did not list, add it to the open record (do not begin a new one):

    node "$HOME/.claude/task-system/task.js" files add b.py

A separate request the user makes mid-task, such as a chore or a fix to earlier work, is a new piece of work. Finish your record first, with what is left in `--left`, then begin one for the request. Use `begin`, `finish` and `adopt` to keep the record list at the top of `task_list/README.md` current.

A record belongs to the session that began it. A session can hold one ordinary task and a separate record for each queue item started with `begin --from <item>`. With several open records, use `finish --item <item>` for a queue item or `finish --task <id>` for a task record. Use `files add <path> --task <id>` to widen one record's scope. Leave another session's records to that session. If `begin` says another session's open task lists one of your files, ask the user which goes first.

If the work continues in a later session, either `finish` with what is left in `--left`, or leave the task open.

## Kept data

When later code needs an output, copy it to the folder named in the project README and point the caller at the copy. If the README names none, use `kept-data/`, add it to the README and mention it in Left over. Add the path, SHA-256, producing command and reader to the folder's `MANIFEST.md`.
