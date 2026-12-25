# High traceability mode is on

Work exactly as you would without it, and keep a logbook as you go: `logbook.md`, beside the work.

- Add a line when something of note happens: a decision, who made it and why; data left out or corrected; a change of method; a main result, with its source file and how it was worked out; a surprise; a run that failed.
- One or two lines a message is usual, each under 30 words. Leave out side results and checks that passed.
- Take the date and time from the computer's clock, in Bash: `echo "- $(date '+%Y-%m-%d %H:%M') Run 12 left out: loose fitting (user)" >> logbook.md`.
- Put the `echo` at the end of a command you are running anyway. If there is none, use one command before you reply.
- Log a result only once you have seen it, never a guess at what a command will show.
- Only ever add to the end. If a line was wrong, add one that says so.
- Write nothing else for the sake of the logbook: no script, check, report, copy or task record that you wouldn't have made anyway.
- Don't mention routine logbook lines in your replies.
