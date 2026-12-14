# Design Verification Gate (Prompt-Based)

Run this two-stage prompt gate whenever Mode B proposes introducing or retaining a named design pattern. Do not rely solely on tests passing—this gate validates **design necessity and conceptual simplicity**.

## Part 1 · Pre-Introduction Justification (Before Writing Pattern Code)

Before writing any pattern structure, state these 3 bullets explicitly:

1. **Simpler alternative rejected**: Which flat/direct alternative (plain function, closure, lookup map, tagged union, single module) was evaluated and why it concretely fails today.
2. **Active trigger met today**: Which threshold holds right now (`>= 2` real concrete variants, 3rd repetition, named structural smell, or hard concurrency/distributed constraint).
3. **New concepts added**: Exact new types, files, or indirection layers the pattern introduces.

If any bullet relies on *"might need later"* or *"easier to extend someday"*, **stop and write direct flat code instead**.

## Part 2 · Post-Design Ablation Audit (After Drafting / Implementing)

Test every introduced pattern element against its ablation question:

| Pattern Element | Design Ablation Question | Keep Only If |
| :--- | :--- | :--- |
| Interface / Abstract Base | Does it have `>= 2` concrete implementations today? | `>= 2` real implementations exist (never 1 real + 1 mock/future) |
| Factory / Registry / Builder | Can callers construct directly or pass an options object? | Construction enforces non-trivial invariants or dynamic dispatch |
| Strategy / Policy / Visitor | Can a function param, `Map`, or tagged-union `switch` replace it? | Multiple cohesive methods or `>= 3` call sites vary together |
| Wrapper / Proxy / Decorator / Facade | **Deletion Test**: If removed, does complexity vanish or spread? | Complexity demonstrably reappears across N callers |
| Config / Hook / Extension Point | Does a current caller vary this knob today? | A real caller varies it now (zero speculative knobs) |

## Part 3 · Gate Verdict

1. **Revert failed elements**: Any element failing its *Keep Only If* criterion must be collapsed back into flat direct code before finalizing.
2. **Concept-count check**: Confirm the pattern reduces total concepts callers must hold rather than scattering the same complexity across more files.
3. **Report briefly**: End with a 3-line gate summary:
   - Pattern verdict (`kept` or `reverted to flat code`) + active trigger
   - Any elements collapsed during ablation
   - Net change in interfaces/files/concepts
