## 11. Orchestration and model assignments

Claude and Codex share authoring prompts and review procedures. When spawning a subagent, set the provider's `model` parameter explicitly.

<a name="큰-작업과-규칙-문서"></a>

### Multi-stage work and rule documents

- In multi-stage planning, each owner saves their draft, review, or decision in project Markdown as soon as the stage finishes. Record the result, reasoning, open issues, and next work. The main session reads the saved file before moving on and gives the next owner its path. For Shorts, follow [stage records](16-shorts-planning.md#stage-records).
- Delegate independently verifiable deliverables. Give each subagent its required reading, files to edit, and completion criteria. Run independent work in parallel and confirm handoffs for dependent work.
- When a long rules file mixes procedures for different stages or owners, have their domain owner split it by stage. Keep shared rules and entry links in the original file. The main session verifies the folder index, existing references and anchors, coverage, and consistency.

<a name="codex-오케스트레이션"></a>

### Codex orchestration

- For Shorts, the [Shorts role assignments](16-shorts-style.md#role-assignments) take precedence for the main session and all subagents. Use the defaults below for other work.
- Use Astra (`gpt-6.3-astra`, effort `medium`) for the main session.
- Assign research, simple edits, and repetitive tasks to Sol (`gpt-6.2-sol`).
- Keep planning, design, writing, complex problem-solving, and final decisions with the main Astra. Use Astra if delegating any of these tasks.
- For Orca workers, follow the `orchestration` skill and pass the assigned model through `--model`.

| Task | Claude model | Codex model | Scope |
|---|---|---|---|
| Article writing or judgment-heavy revisions | `opus` (Opus 5.5, `high`) | `gpt-6.3-astra` | Structure, analogies, slide copy, and review revisions |
| Research | `sonnet` | `gpt-6.2-sol` | Report official sources per [fact-checking](07-fact-checking.md) |
| Format review | `sonnet` | `gpt-6.2-sol` | [Format review](08-review.md#8-0-format-review-before-beginner-review) |
| Beginner persona review | `sonnet` | `gpt-6.2-sol` | [Beginner review](08-review.md#8-beginner-persona-review) |
| SEO review | `sonnet` | `gpt-6.2-sol` | [SEO review](08-review.md#8-2-seo-review-after-beginner-review) |

- Claude article writing and revisions require Opus 5.5 at `high` effort (user instruction, 2026-12-19, equivalent to Astra on Codex). Specify both model and effort for subagents and workers.
- The main session may write if it meets the table's requirements, including Claude's effort. Otherwise delegate to the assigned model. Delegate when the user requests a subagent.
- Claude's main session may fix typos or change one or two words.
- Writing subagents start with the [shared quality bar](index.md#shared-quality-bar), [shared design](../../_design/index.md), and [article rules](index.md#articles).
- Use the [review rules](08-review.md) for review order, separation of roles, and exceptions. Report any model substitution and its reason.
