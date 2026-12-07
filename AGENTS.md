# Lustre

A glass design system for Tauri apps, distributed as a shadcn registry. React, TypeScript, Tailwind v4. See `DESIGN.md` for the design, `README.md` for consumers.

## Keep the agent skill up to date

**Always update `skills/lustre/SKILL.md` in the same change as anything it describes.** It is installed globally and used in other repos, where it is the only documentation an agent has. This covers:

- Registry items added, removed or renamed, or their dependencies and file targets
- Component names, props and behaviour
- Tokens, type scale, icon names and tile tones
- Install and update steps, the registry URL
- Design principles and rules for the glass

Before finishing any change, check the skill against it. Also update `DESIGN.md` and `README.md` where they cover the same thing.

## Layout

| Path | What | Edit? |
|---|---|---|
| `tokens.json` | Source of truth for tokens | yes |
| `scripts/build-registry.py` | Generates `registry.json`; defines the registry items and the shadcn variable mapping | yes |
| `scripts/build-icons.mjs` | Generates icon CSS and types | yes |
| `registry/lustre/styles/lustre.css` | The material and surface classes (`lu-*`) | yes |
| `registry/lustre/ui`, `blocks` | Components | yes |
| `registry/lustre/tauri`, `lib/lustre-window.ts`, `styles/lustre-window.css` | The `tauri-window` item; radius and margin must agree across the three | yes |
| `registry/lustre/icons` | SVGs; file name = semantic name | yes |
| `registry/lustre/styles/lustre-icons.css`, `lib/icon-names.ts` | Generated | no |
| `registry.json` | Generated, committed | no |
| `skills/lustre/SKILL.md` | The installable agent skill | yes |

## Commands

```sh
npm install
npm run tokens:build     # after tokens.json or build-registry.py
npm run icons:build      # after changing SVGs
npm run registry:build   # both, then writes public/r
npm run apps:sync        # overwrite foundation files in local apps that use @lustre
```

There are no tests. Verify with `npm run registry:build`. For changes to install behaviour, serve `public/r` locally (rebuilt with that URL as the base) and `shadcn add` into a throwaway app.

## Conventions

- Components are thin wrappers that apply `lu-*` classes; styling lives in `lustre.css`. Set `data-slot`, accept `className` through `cn`, spread the remaining props.
- Import between registry files as `@/registry/lustre/...`; shadcn rewrites these on install.
- A new component goes in `registry/lustre/ui` and in the `items` list in `scripts/build-registry.py`.
- Tokens are not written into CSS or components as literals if a variable exists.
- `skills/lustre` is symlinked into `~/.agents/skills` on the maintainer's machine, so skill edits are live immediately, before any commit.
- The `pre-push` hook (`.githooks`, set by `npm install`) runs `scripts/sync-apps.mjs` when `main` is pushed: it builds the working tree and overwrites foundation files in sibling apps that have the `@lustre` registry. A new foundation item needs an entry in `FOUNDATION` there.
- Pushing to `main` publishes the registry to GitHub Pages (`.github/workflows/pages.yml`), so apps pick it up on their next add.
