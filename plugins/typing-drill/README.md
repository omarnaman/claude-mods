# typing-drill

Keep up with what Claude is building, and get typing practice, by typing the
interesting parts of the new code while Claude keeps working.

When you ask Claude to implement a feature or a library, it picks 1-3
instructive snippets of the code it just wrote (the core algorithm, an
idiomatic language feature, a key API call) and queues them with a one-line
note on what to notice. A **Typing drill** pane shows the current snippet:

- Type the bold line and press Enter. Leading indentation is optional.
- Correct characters turn green, wrong ones red; a line only advances once it matches.
- `Skip snippet` drops the current one.
- Words per minute and accuracy are shown for the session and all time (kept between sessions).

Run `/typing` to open or focus the pane. Escape returns the keyboard to the prompt and closes the pane.

## How it works

The mod registers a tool, `mcp__typing-drill__queue_snippets`, whose description
tells Claude when to call it and what makes a good snippet. A snippet is queued
only if its code appears in the named file (whitespace aside), so the drill is
always real code from your project. Snippets are capped at 20 lines, and the
queue at 12.

| Component | Path |
|---|---|
| Hooks module | `hooks/register.tsx` (declared in `hooks/hooks.json`) |
| State types | `types.d.ts` |

## Install

```
/plugin install typing-drill --marketplace <owner>/<repo>
```
