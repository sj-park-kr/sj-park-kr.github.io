## 6. Animation rules

**Review the still image first.** Readers should be able to identify direction, what changes, the decision rule, and the result. Add animation only when it clarifies the route or when a state changes.

- Use one kind of movement and at most 4 animated elements per image. Reserve animation for pages that need it. Avoid JavaScript.
- If the comparison is the point, pause for about 1 second at the difference and label the state. Avoid duplicate static panels showing the same content.
- With reduced motion (`prefers-reduced-motion: reduce`), the shared CSS hides `packet` and stops `blink`. Put new CSS animations only inside `@media (prefers-reduced-motion: no-preference)`.

**Prop movement.** Move a real prop by folding a map or inserting a card, for example. Allow time to read both states.

**Flow shown by a moving dot** (`packet`). Use it to show where a message starts and ends.
```html
<circle class="packet" r="5"><animateMotion dur="1.6s" begin="0.4s" repeatCount="indefinite" path="M104,130 L146,130"/></circle>
```
- Watch one full cycle. Check that the dot reaches the final recipient without passing through a stopped component or broken connection.
- For an independent segment, copy the connection line's `d` value from the same image into `path` unchanged.
- For one ordered flow (①→②→③), move one dot through the arrows in sequence. Separate dots with staggered `begin` values cannot represent one traversal.
- When comparing delivery patterns, such as one at a time and all at once, move the dots in the actual order. Use the same speeds and cycle lengths in both panels.
- Use one dot per independent flow, such as drop-off ①–③ and pickup ④–⑤.

**State emphasis by blinking** (`blink`). Use it for a fault or the part readers should look at now.
```html
<rect class="bad blink" .../>
```

### No interactive demo widgets
- [Compare both cases in one image](05-svg.md#side-by-side-comparisons) when a switch or buttons would otherwise be needed to see the difference.
