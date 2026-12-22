# Rules for code

Before writing code, stop at the first answer that works:
1. Does this need to exist? 2. Is it already in this codebase? 3. Does the standard
library or an installed dependency do it? 4. Then write the least code that works,
plus one test for any branch, loop or parser.
- Use an existing test when it covers that behavior. For a missing case, pick an input and expected outcome from the contract.
- Change only what the request needs. Every changed line traces to the request.
- Preserve input combinations the request allows. When it provides a worked example, run it through the public entry point and compare the result with the expected output.
- No options, layers or error handling for cases that cannot happen.
- Match the names and style already in the file.
- Add a public module only for a production caller or a specific independent use.
- Comments say why, never what. Delete a comment that repeats the code.
