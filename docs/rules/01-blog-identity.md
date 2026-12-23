## 1. Blog identity as a technical storybook

**Readers should be able to follow why the problem happens and how it gets solved by flipping through the pictures alone.** Apply the [shared standards](index.md#shared-quality-bar) to articles as follows.

- **Start** with a familiar action and an unexpected result. Junior developers and vibe coders should be able to spot what looks wrong before they learn any new terms.
- **On the next page**, show a change that answers the question raised by the previous page. Draw where the same object went or which value made the results diverge. Readers should be able to follow the answer through the [page titles](04-slides-writing.md#title-h3) alone.
- **By the last page**, readers should be able to explain the original result. Service articles return to the screen the user saw. Concept articles show when to use the concept and what to watch for. Choose the sequence in [article structure](03-article-structure.md).

### Formats the author has rejected
- Long, novel-like narration, pages full of tables, several explanations on one page, and emoji or icons used only as decoration.
- Extra summary boxes or a page-by-page repetition of both an analogy and the real operation. The front matter `summary` supplies the one-line summary.
- Comparisons that require flipping between pages or pressing a button. [Show both cases in one image using the same baseline](05-svg.md#side-by-side-comparisons).
- Tutorials that list installation steps and commands. For commands or settings that readers need to choose between, [show only what changes](13-reader-pitfalls.md) as in P1.
- Simplifications that [omit operating conditions or treat unverified claims as facts](07-fact-checking.md). Keep conditions that change the outcome in the article. Link to the episode covering detailed settings or defaults.

### Relationship to video
- Use the advanced topics from the [series plan](02-series-files.md#production-and-publication-order) to help junior developers and vibe coders make their own design decisions. Start with the same example, values, and conditions as the video. Draw where the simplest implementation breaks down, what design addresses it, and what it costs.
- Explain terms and behavior from the beginning so readers can follow without watching the video. In [architecture articles](03-article-structure.md#architecture-articles), include conditions that change outcomes and what happens on failure. [Distinguish published implementations from design examples](07-fact-checking.md).
