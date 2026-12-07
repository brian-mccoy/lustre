---
name: lustre
description: Install and use Lustre, a glass design system for Tauri apps distributed as a shadcn registry (React, TypeScript, Tailwind v4). Use when asked to add Lustre to a repo, build or restyle UI with Lustre or its glass material (launcher, glass window, panel, list rows, search field, key hints, icons), update an app's Lustre files, or when a project has an `@lustre` registry in components.json or imports lustre.css.
---

# Lustre

A thick, refracting glass material (a lightly blurred bevel band around a frosted core) with the tokens, system type, surfaces and icons that sit on it. It ships as source files through a shadcn registry, not as an npm package.

Source: `github.com/brian-mccoy/lustre`. Registry: `https://brian-mccoy.github.io/lustre/r/{name}.json`.

## Design philosophy

- **One material.** Every window, popover and panel is the same glass sheet. Hierarchy inside it comes from two surfaces: **chip** (raised: selected or pressable) and **well** (recessed: code, set-in content).
- **Glass needs something behind it.** The effect is refraction of what is underneath. On a flat opaque page it looks like a plain card.
- **Native feel.** System fonts (SF on macOS), compact desktop sizes (13px rows, 40px row height), keyboard first with visible key hints, default cursor on rows.
- **Legible on glass.** Text is `--fg` or `--fg-muted`. Colour is for focus, checked state, links and icon tiles.
- **Foundation is shared, components are yours.** Apps never edit the theme or stylesheets; they freely edit the copied components.
- **Icons are named by meaning**, so the icon set can change without touching call sites.

## Install in a repo

Needs React, TypeScript, Tailwind v4 and shadcn.

1. Check for `components.json`. If missing, run `npx shadcn@latest init`.
2. Register the registry (once per app), then add what you need:
   ```sh
   npx shadcn@latest registry add '@lustre=https://brian-mccoy.github.io/lustre/r/{name}.json'
   npx shadcn@latest add @lustre/launcher
   ```
3. Import the stylesheets in the main CSS file (the one named in `components.json` under `tailwind.css`). shadcn does not do this for you:
   ```css
   @import "tailwindcss";
   @import "./styles/lustre.css";
   @import "./styles/lustre-icons.css";
   ```
   The files are written to `src/styles/`; adjust the relative path if the CSS file is not in `src/`.
4. Dark mode: put the `dark` class on `<html>`.

If the registry URL returns 404, tell the user the registry is not published. Do not hand-recreate the files.

| Item | What you get | Pulls in |
|---|---|---|
| `lustre-theme` | Tokens as CSS variables, light and dark, mapped onto shadcn's names | |
| `lustre-glass` | `src/styles/lustre.css` | theme |
| `icon` | `Icon`, `IconTile`, icon names, `src/styles/lustre-icons.css` | glass stylesheet |
| `glass` | `Glass`, `GlassChip`, `GlassWell`, `GlassCode`, `GlassDivider` | glass stylesheet |
| `list-row` | `List`, `ListLabel`, `ListRow`, `ListRowMeta` | glass stylesheet |
| `search-field` | `SearchField` | glass stylesheet, `icon` |
| `key-hint` | `KeyHint` | glass stylesheet |
| `launcher` | `Launcher` block | `glass`, `icon`, `list-row`, `search-field`, `key-hint` |

`lustre-icons.css` only arrives with `icon`. If you install without it (for example `glass` alone), leave out that import.

The theme overwrites shadcn's colour variables, so stock shadcn components take on the look. `--primary` is Lustre's blue; shadcn's `--accent` is the hover fill.

## Use it

```tsx
import { Glass, GlassDivider } from "@/components/ui/glass"
import { IconTile } from "@/components/ui/icon"
import { KeyHint } from "@/components/ui/key-hint"
import { List, ListLabel, ListRow, ListRowMeta } from "@/components/ui/list-row"
import { SearchField } from "@/components/ui/search-field"

<Glass className="w-[580px]">
  <SearchField placeholder="Search…" />
  <GlassDivider />
  <List>
    <ListLabel>Suggested</ListLabel>
    <ListRow selected>
      <IconTile name="terminal" tone="ink" />
      Terminal
      <ListRowMeta>Application</ListRowMeta>
    </ListRow>
  </List>
  <GlassDivider />
  <div className="flex h-10 items-center justify-end px-4">
    <KeyHint label="Open" keys={["↵"]} />
  </div>
</Glass>
```

- `Launcher` props: `items` (`{ id, name, kind, icon, tone? }`; sample data if omitted), `appName`, `onOpen(item)`. It filters by name and handles arrows and Enter.
- `Icon`: `name`, `size` = `sm` 14px, `md` 16px (default), `lg` 20px. Decorative (`aria-hidden`), so label the button around it.
- Icon names: `add browser calendar check close delete folder forward lock menu messages music note search settings terminal`.
- `IconTile` tones: `blue` (default), `violet`, `green`, `orange`, `pink`, `ink`.
- `ListRow` is a `button`; only one row in a list is `selected`. `ListRow` does no keyboard navigation of its own.
- `GlassWell` is a `pre`, `GlassCode` is inline `code`, `GlassChip` is a `div`.
- `lu-border` adds the glass border to any element.

### Tokens

Use variables instead of literal values.

- Text and colour: `--fg`, `--fg-muted`, `--ground` (opaque page), `--divider`, `--primary`, `--ring`. Also Tailwind utilities, e.g. `text-fg-muted`, `bg-chip`.
- Surfaces: `--chip`, `--chip-hover`, `--well`.
- Spacing: `--space-1` to `--space-5` = 4, 8, 12, 16, 24px.
- Radius: `--radius-sheet` 28, `--radius-core` 22, `--radius-row` 10, `--radius-tile` 7, `--radius-chip` 6 (px).
- Fonts: `--lu-font-sans`, `--lu-font-mono`.
- Type scale (px size/line, weight; no variables): title 24/29 700, search 17/22 400, body 14/20 400, row 13/18 500, label 12/16 600, caption 11/14 500, code 13/18 mono.

## Rules for the glass

- Never nest a `Glass` in a `Glass`. Use chip and well surfaces inside.
- Never put `backdrop-filter`, `filter` or `opacity` below 1 on a `Glass` or any ancestor. Both glass layers must see what is behind the sheet. This includes fade-in animations on a wrapper.
- `Glass` uses its `::before` and `::after` and puts `position: relative; z-index: 1` on direct children. Don't reuse those pseudo-elements, and wrap any child that must be absolutely positioned.
- Keep the `-webkit-backdrop-filter` lines: Tauri on macOS renders with WebKit.
- CSS glass only blurs web content. Blurring the desktop behind a transparent Tauri window is a native window effect configured in Tauri.

## Updating an app

- Foundation (theme variables, `lustre.css`, `lustre-icons.css`): never edit in the app. Update with `npx shadcn@latest add @lustre/lustre-glass @lustre/icon --overwrite`.
- Components (`components/ui`, the launcher): edit freely. `--overwrite` replaces local edits, so check the diff first.

A change that belongs in the foundation, or a missing icon, is made in the Lustre repo, not in the app.
