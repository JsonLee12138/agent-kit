# Creating a New Vite+ Project

## Preparation

1. Read https://viteplus.dev/guide/create to confirm supported templates, compatibility, and flags.
2. Check whether `vp` is installed globally; global installation is optional:
   - macOS / Linux: `curl -fsSL https://vite.plus | bash`
   - Windows (PowerShell): `irm https://vite.plus/ps1 | iex`
   - After global install, open a new terminal, follow https://viteplus.dev/guide/upgrade to select the target release/preview, and verify `vp toolchain --global`.
3. Without a global installation, run the intended release via a supported Node.js runtime:
   - Release example: `pnpm dlx --package=vite-plus@<version> vp create` (or `npx --package=vite-plus@<version> vp create`).
   - Preview build: pass `--registry=https://registry-bridge.viteplus.dev` to `pnpm` or `npx` before the `vp` command with the PR preview version.

## Scaffolding & Verification

1. Run `help create` on the target CLI first to confirm exact template names and flags.
2. Choose template, target directory, package manager, and target release/preview, then scaffold with `vp create`. **Never overwrite existing project files.**
3. Install dependencies and run the full baseline verification:
   - `vp install`
   - `vp check`
   - `vp test`
   - `vp build` (for applications) or `vp pack` (for libraries)
   - Without a global CLI, invoke the local CLI via the package manager (`pnpm exec vp check` or `npm exec -- vp check`).
4. Explain to the user how to run `vp dev` for the dev server and `vp run <task>` for project scripts/tasks.
5. Report setup changes, validation results, and any remaining work. Do not commit or push unless asked.
