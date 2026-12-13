# Frontend & UI Patterns

> **Anti-overengineering rule:** Prefer local component state, URL state, and server-cache libraries (e.g., TanStack Query) over premature global stores or multi-layer wrapper hierarchies (`Container/Presenter` splits with 1 consumer).

## Application & Rendering Architectures

- **Unidirectional Data Flow (Flux / Elm / Reducer)**: State updates flow strictly `Event/Action -> Pure Transition -> View`. Ideal when state transitions have interdependent rules; overkill for simple controlled forms.
- **URL as Source of Truth**: Keep filters, pagination, tabs, and modals shareable in URL search params before reaching for client stores.
- **Server-First / Streaming SSR / Islands / RSC**: Ship zero JS for static/read-only shells; hydrate only interactive islands or leaf client components.
- **MV* (MVC / MVP / MVVM / MVI)**:
  - *MVVM*: View binds reactively to ViewModel state (Vue Composition API, SwiftUI).
  - *MVI*: Intent -> immutable State reduction -> View render (predictable mobile/reactive UIs).

## Component Composition & State Patterns

- **Custom Hooks / Composables**: Extract reusable stateful behavior without wrapper DOM nodes or HOC nesting. *Rule of Three*: keep inline inside one component until shared across >= 2–3 places.
- **Compound Components**: Parent + subcomponents (`<Tabs><Tabs.List /><Tabs.Panel /></Tabs>`) sharing implicit context so callers compose layout freely without giant prop bags. *Do NOT use* when a single flat component with 3–4 props works.
- **Controlled vs Uncontrolled (+ Control Props)**: Support internal default state (`defaultValue`) or parent control (`value` + `onChange`) cleanly—never mix both simultaneously on the same field.
- **State Reducer**: Expose `(state, action) => nextState` override hook only for reusable design-system primitives needing deep behavioral customization.
- **Provider / Context**: Pass cross-cutting app state (auth, theme, i18n). Split high-frequency changing values from static callbacks to avoid subtree re-renders.

## UX & Performance Patterns

- **Optimistic UI**: Update UI immediately on user action and roll back cleanly on server error (for low-risk, reversible actions like likes, toggles, inline renames).
- **Virtualization (Windowing)**: Render only visible viewport rows when rendering > ~200–500 complex items.
- **Debounce / Throttle + AbortController**: Cancel stale in-flight searches and throttle scroll/resize handlers; always handle cleanup on unmount.
- **Error Boundaries & Skeletons**: Isolate subtree crashes and match layout dimensions during async loading to prevent CLS.
