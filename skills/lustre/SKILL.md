---
name: lustre
description: Install and use Lustre, a glass design system for Tauri apps distributed as a shadcn registry (React, TypeScript, Tailwind v4). Use when asked to add Lustre to a repo, build or restyle UI with Lustre or its glass material (launcher, glass window, panel, list rows, search field, form fields, key hints, icons), update an app's Lustre files, or when a project has an `@lustre` registry in components.json or imports lustre.css.
---

# Lustre

A thick, refracting glass material (a lightly blurred bevel band around a frosted core) with the tokens, system type, surfaces and icons that sit on it. It ships as source files through a shadcn registry, not as an npm package.

Source: `github.com/brian-mccoy/lustre`. Registry: `https://brian-mccoy.github.io/lustre/r/{name}.json`.

## Design philosophy

- **One material.** Every window, popover and panel is the same glass sheet. Hierarchy inside it comes from surfaces: **chip** (raised: key caps), **well** (recessed: code, set-in content), flat **row fills** (hover, selected) and the recessed **field**.
- **Focus and selection change the surface.** They never add a frame outside the element's own shape: no outlines with offsets, no drop shadows on rows. A selected row gets a flat fill; keyboard focus is a 1px inner hairline in `--ring`; a focused search field shows only its caret.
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
| `tauri-window` | Native glass window for macOS: `lustre_window.rs`, `lustre-window.ts`, `lustre-window.css` | glass stylesheet |
| `icon` | `Icon`, `IconTile`, icon names, `src/styles/lustre-icons.css` | glass stylesheet |
| `glass` | `Glass`, `GlassChip`, `GlassWell`, `GlassCode`, `GlassDivider` | glass stylesheet |
| `list-row` | `List`, `ListLabel`, `ListRow`, `ListRowMeta`, `ListRowAction` | glass stylesheet |
| `search-field` | `SearchField` | glass stylesheet, `icon` |
| `field` | `Field`, `FieldLabel`, `FieldInput` | glass stylesheet |
| `key-hint` | `KeyHint` | glass stylesheet |
| `launcher` | `Launcher` block | `glass`, `icon`, `list-row`, `search-field`, `key-hint` |

`lustre-icons.css` only arrives with `icon`. If you install without it (for example `glass` alone), leave out that import.

The theme overwrites shadcn's colour variables, so stock shadcn components take on the look. `--primary` is Lustre's blue; shadcn's `--accent` is the hover fill.

## Glass windows in Tauri

Use this whenever the window itself is the glass (note, launcher, popover over the desktop). Do not hand-roll transparency, dragging or resizing.

```sh
npx shadcn@latest add @lustre/glass @lustre/tauri-window
```

This writes `src-tauri/src/lustre_window.rs`, `src/lib/lustre-window.ts` and `src/styles/lustre-window.css`. macOS 26 or later only. Then:

1. `src-tauri/Cargo.toml`:
   ```toml
   [dependencies]
   tauri = { version = "2", features = ["macos-private-api"] }

   [target.'cfg(target_os = "macos")'.dependencies]
   block2 = "0.6"
   objc2 = "0.6"
   objc2-app-kit = "0.3"
   objc2-foundation = "0.3"
   objc2-quartz-core = "0.3"
   ```
2. `src-tauri/tauri.conf.json`: `app.macOSPrivateApi: true` and `bundle.macOS.minimumSystemVersion: "26.0"`. Remove from `app.windows` any window that should be glass; build it in Rust.
3. Rust:
   ```rust
   #[cfg(target_os = "macos")]
   mod lustre_window;

   // Once, in .setup():
   lustre_window::install();

   // For each window:
   let builder = WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
       .inner_size(360.0, 360.0)
       .min_inner_size(240.0, 240.0);
   let window = lustre_window::configure(builder).build()?;
   lustre_window::apply(&window)?;
   ```
4. Main CSS, after `lustre.css`:
   ```css
   @import "./styles/lustre-window.css";
   ```
5. The page, once:
   ```ts
   import { dragAnywhere } from "@/lib/lustre-window"
   dragAnywhere(document)
   ```
6. Render a single `<Glass>` as the direct child of `#root`.

Things to know:

- The window is 16px larger than the sheet in each direction (an 8px invisible margin each side). Clicks in the margin belong to the window.
- `install()` applies to every resizable window in the app, so make every resizable window a Lustre window.
- A press outside a button, link, label or form field is swallowed so it can drag. For a `contenteditable` editor, pass `dragAnywhere(document, { click })` and place the caret yourself. Option-drag selects text.
- Resize cursors may not show while the window is unfocused.
- The shadow is limited to what fits in the margin.
- The window's bevel is clear Liquid Glass. To tune it, override `--glass-bevel-fill`, `--glass-tint-top`, `--glass-tint-bottom` or `--glass-core-border` with `:root:not(.dark)` and `:root.dark` selectors.
- All three files are foundation: don't edit them. The radius and margin must agree across them.

## Use it

```tsx
import { Glass, GlassDivider } from "@/components/ui/glass"
import { Field, FieldInput, FieldLabel } from "@/components/ui/field"
import { Icon, IconTile } from "@/components/ui/icon"
import { KeyHint } from "@/components/ui/key-hint"
import { List, ListLabel, ListRow, ListRowAction, ListRowMeta } from "@/components/ui/list-row"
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
    <ListRow
      description="Oat milk, eggs, coffee filters"
      action={
        <ListRowAction aria-label="Delete note" onClick={remove}>
          <Icon name="delete" />
        </ListRowAction>
      }
      onClick={open}
    >
      Grocery list
    </ListRow>
  </List>
  <GlassDivider />
  <div className="flex h-10 items-center justify-end px-4">
    <KeyHint label="Open" keys={["↵"]} />
  </div>
</Glass>

<Field>
  <FieldLabel>Note title</FieldLabel>
  <FieldInput defaultValue="Grocery list" />
</Field>
```

- `Launcher` props: `items` (`{ id, name, kind, icon, tone? }`; sample data if omitted), `appName`, `onOpen(item)`. It filters by name and handles arrows and Enter. Focus stays in the search field: rows get `tabIndex={-1}` and the arrows move `selected`. Use the same pattern for any list driven from a search field.
- `Icon`: `name`, `size` = `sm` 14px, `md` 16px (default), `lg` 20px. Decorative (`aria-hidden`), so label the button around it.
- Icon names: `add browser calendar check close delete folder forward lock menu messages music note search settings terminal`.
- `IconTile` tones: `blue` (default), `violet`, `green`, `orange`, `pink`, `ink`.
- `ListRow` renders a wrapper `div` (`.lu-row`, carries the fill) around a `button` that fills it (`.lu-row-main`). `className` goes to the wrapper; every other prop (`onClick`, `tabIndex`, `ref`, …) goes to the button. Props: `selected` (flat fill, `aria-current="true"` on the button; only one row in a list), `description` (a preview line: the row becomes two lines, 52px, children become the title at weight 600, both lines truncate), `action` (a `ListRowAction`). `ListRow` does no keyboard navigation of its own.
- One-line rows (40px) take free content: `IconTile`, name, `ListRowMeta`. With `description`, pass only the title as children.
- `ListRowAction` is an icon `button` for the `action` slot; `aria-label` is required. It sits on top of the row's trailing end (buttons cannot nest), hidden until the row is hovered, selected or has focus inside. Its icon is drawn at 14px.
- `Field` wraps a `FieldLabel` (a real `<label>`) and a `FieldInput` (36px) and ties them with a generated id. To set the id, pass `id` to `Field`, not to the input. `FieldInput` takes normal input props.
- `SearchField` shows no focus ring: the caret (in `--ring`) is the indicator and the icon goes from `--fg-muted` to `--fg`. Its icon lines up with row content in a `List` below it.
- `GlassWell` is a `pre`, `GlassCode` is inline `code`, `GlassChip` is a `div`.
- `lu-border` adds the glass border to any element.

### Tokens

Use variables instead of literal values.

- Text and colour: `--fg`, `--fg-muted`, `--ground` (opaque page), `--divider`, `--primary`, `--ring`. Also Tailwind utilities, e.g. `text-fg-muted`, `bg-chip`.
- Surfaces: `--chip` (key caps), `--well`, `--row-hover`, `--row-selected`, `--field`, `--field-rim`, `--field-focus`. `--chip-hover` is the hover fill of stock shadcn controls.
- Spacing: `--space-1` to `--space-5` = 4, 8, 12, 16, 24px.
- Radius: `--radius-sheet` 28, `--radius-core` 22, `--radius-row` 10, `--radius-tile` 7, `--radius-chip` 6 (px).
- Fonts: `--lu-font-sans`, `--lu-font-mono`.
- Type scale (px size/line, weight; no variables): title 24/29 700, search 17/22 400, body 14/20 400, row 13/18 500, label 12/16 600, caption 11/14 500, code 13/18 mono.

### Focus and selection in your own components

- Never use an outline with an offset, a ring outside the element, or a drop shadow to show focus or selection.
- Keyboard focus: `outline: none` plus `box-shadow: inset 0 0 0 1px var(--ring)` on `:focus-visible`.
- Selection and hover: a flat fill (`--row-selected`, `--row-hover`), no rim or shadow, no weight change.
- Text inputs: `caret-color: var(--ring)`.

## Rules for the glass

- Never nest a `Glass` in a `Glass`. Use chip and well surfaces inside.
- Never put `backdrop-filter`, `filter` or `opacity` below 1 on a `Glass` or any ancestor. Both glass layers must see what is behind the sheet. This includes fade-in animations on a wrapper.
- `Glass` uses its `::before` and `::after` and puts `position: relative; z-index: 1` on direct children. Don't reuse those pseudo-elements, and wrap any child that must be absolutely positioned.
- Keep the `-webkit-backdrop-filter` lines: Tauri on macOS renders with WebKit.
- CSS glass only blurs web content. Over the desktop it shows stale colours; use `tauri-window`.

## Updating an app

- Foundation (theme variables, `lustre.css`, `lustre-icons.css`, the `tauri-window` files): never edit in the app. Update with `npx shadcn@latest add @lustre/lustre-glass @lustre/icon --overwrite` (add `@lustre/tauri-window` if installed).
- Components (`components/ui`, the launcher): edit freely. `--overwrite` replaces local edits, so check the diff first.

On the maintainer's machine, foundation files are overwritten automatically whenever Lustre's `main` is pushed, so a local edit to one will be lost.

A change that belongs in the foundation, or a missing icon, is made in the Lustre repo, not in the app.
