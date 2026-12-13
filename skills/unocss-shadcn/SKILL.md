---
name: unocss-shadcn
description: Configure UnoCSS with unocss-preset-shadcn and unocss-preset-animations, enforce theme customization inside uno.config, and keep an empty Tailwind config anchor for shadcn CLI.
---

# UnoCSS + shadcn

Three strict conventions for using `shadcn` components cleanly inside a UnoCSS project.

## Hard Rules

1. **Require both shadcn presets**: Enable `unocss-preset-shadcn` **and** `unocss-preset-animations` alongside UnoCSS's Tailwind compatibility preset (`presetWind4()` by default, or `presetWind3()` if requested). Include component directories in `content.pipeline.include`.
2. **Themes live in `uno.config.*` only**: Define all color palettes, radius tokens, CSS variables, and dark mode selectors inside `uno.config.*` (`presetShadcn(...)` / `theme`). **Never edit generated shadcn component style files directly to customize themes.**
3. **Keep an empty Tailwind config anchor for `shadcn` CLI**: Maintain an empty Tailwind config file (e.g., `tailwind.config.ts` exporting `{}` with a brief why-comment, or the minimal Tailwind v4 CSS anchor required by your `shadcn` CLI version) so `npx shadcn@latest add` detects Tailwind and generates components normally without touching UnoCSS's build pipeline.
   - Add that empty anchor file to `knip.json` `ignore` so dead-file checks do not flag or delete it.

## Reference `uno.config.ts`

```ts
import { defineConfig, presetWind4 } from 'unocss'
import presetAnimations from 'unocss-preset-animations'
import { presetShadcn } from 'unocss-preset-shadcn'

export default defineConfig({
  presets: [
    presetWind4(),
    presetAnimations(),
    presetShadcn({
      // Customize theme tokens here, never inside generated UI components
    }),
  ],
  content: {
    pipeline: {
      include: [
        /\.(vue|svelte|[jt]sx|mdx?|astro|html)($|\?)/,
        '(components|src)/**/*.{js,ts}',
      ],
    },
  },
})
```

## Empty CLI Anchor Example

```ts
// tailwind.config.ts
// Anchor file required solely for shadcn CLI framework detection; styling is handled by UnoCSS.
export default {}
```
