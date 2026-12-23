## 10. Branches and commits

New articles and articles using product_ui require [design review](../../_design/index.md) and a passing pre-commit hook. Never bypass these checks.

- Work, commit, and push only on `main`. Use the existing worktree.
- Run `git branch --show-current` before starting and immediately before committing or pushing. If on another branch or detached HEAD, verify that existing commits and uncommitted changes will survive before switching to `main`. Never force the switch.
- Commit and push only when the user asks.
- Stage only your own changes by naming files individually. Directory-wide commands like `git add docs/` or `git add .` can take the user's work with yours. If a file mixes your changes with existing edits, stage only your hunks. Ask if you cannot isolate them.
- After committing, use `git show --stat` to verify the file list.
