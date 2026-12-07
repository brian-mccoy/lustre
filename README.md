# Lustre

A glass design system for Tauri apps, distributed as a [shadcn](https://ui.shadcn.com) registry. React, TypeScript, Tailwind v4.

Lustre is a thick, refracting glass material (a lightly blurred bevel band around a frosted core) with the tokens, system type, surfaces and icons that sit on it.

## Agent skill

Install the Lustre skill globally so coding agents know how to add and use it in any repo:

```sh
npx skills add git@github.com:brian-mccoy/lustre.git --skill lustre -g
```

Update it later with `npx skills update -g`. On the machine where Lustre itself is developed, link the checkout instead so every edit is live with no update step:

```sh
ln -sfn "$PWD/skills/lustre" ~/.agents/skills/lustre
```

## What is in the registry

| Item | Type | What you get |
|---|---|---|
| `lustre-theme` | theme | Every Lustre token as a CSS variable, light and dark, plus shadcn's own variables mapped onto them |
| `lustre-glass` | stylesheet | `src/styles/lustre.css`: the glass sheet, glass border, chip, well, divider, rows, search field, form field, key hints |
| `tauri-window` | Tauri window | Native glass window: `lustre_window.rs`, `lustre-window.ts`, `lustre-window.css` |
| `icon` | component | `<Icon name="search" />`, `<IconTile />`, and `src/styles/lustre-icons.css` |
| `glass` | component | `<Glass>`, `<GlassChip>`, `<GlassWell>`, `<GlassCode>`, `<GlassDivider>` |
| `list-row` | component | `<List>`, `<ListLabel>`, `<ListRow selected description action>`, `<ListRowMeta>`, `<ListRowAction aria-label>` |
| `search-field` | component | `<SearchField>` |
| `field` | component | `<Field>`, `<FieldLabel>`, `<FieldInput>` |
| `key-hint` | component | `<KeyHint label="Open" keys={["↵"]} />` |
| `launcher` | block | A working launcher assembled from the above |

Installing any component pulls in the stylesheet and theme it needs.

## Publishing

Every push to `main` then rebuilds the registry and publishes it to `https://brian-mccoy.github.io/lustre/r/<item>.json`.

To build locally: `npm install && npm run registry:build`. Output goes to `public/r`.

## Use it in a Tauri app

The app needs shadcn set up already (`npx shadcn@latest init`) with Tailwind v4.

Register the registry once per app:

```sh
npx shadcn@latest registry add @lustre=https://brian-mccoy.github.io/lustre/r/{name}.json
```

Then install what you need:

```sh
npx shadcn@latest add @lustre/launcher
```

Finally, import the two stylesheets in the app's main CSS file, after the Tailwind import:

```css
@import "tailwindcss";
@import "./styles/lustre.css";
@import "./styles/lustre-icons.css";
```

Dark mode follows shadcn's convention: put the `dark` class on `<html>`.

## Glass windows in Tauri

For a window that is itself the glass, blurring the desktop behind it.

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

## Updating an app

Lustre splits into two kinds of file.

- **Foundation: never edit in an app.** The theme variables, `lustre.css` and `lustre-icons.css`. Update with `npx shadcn@latest add @lustre/lustre-glass @lustre/icon --overwrite`.
- **Components: yours to edit.** Everything under `components/ui`. Re-pull one with `--overwrite` only when you want the registry's version back; local edits to that file are replaced.

### Automatic sync on the Lustre machine

Pushing `main` from a Lustre checkout runs `npm run apps:sync` (a `pre-push` hook in `.githooks`, enabled by `npm install`). It builds the registry from the checkout and overwrites the foundation files in every sibling directory whose `components.json` has the `@lustre` registry, without waiting for the Pages deploy. Components are left alone, except `icon.tsx`, which ships in the same item as the icon stylesheet. Set `LUSTRE_APPS` (colon separated directories) to search elsewhere, or pass app paths: `npm run apps:sync -- ../myapp`.

## Changing Lustre

- **A token:** edit `tokens.json`, then `npm run tokens:build`. This regenerates `registry.json`.
- **The material:** edit `registry/lustre/styles/lustre.css`.
- **An icon, or the whole set:** replace SVGs in `registry/lustre/icons` (the file name is the icon's semantic name), then `npm run icons:build`. No call sites change.
- **A component:** edit it under `registry/lustre/ui`, and add new ones to the `items` list in `scripts/build-registry.py`.

## Rules for the glass

- Do not nest one `Glass` in another. Inside glass, use the chip and well surfaces.
- Do not put `backdrop-filter`, `filter` or `opacity` below 1 on a `Glass` or any ancestor. The two layers must both see what is behind the sheet.
- Keep the `-webkit-backdrop-filter` lines. Tauri on macOS renders with WebKit.
- The CSS glass blurs web content only. For a window over the desktop, use `tauri-window`; never rely on `backdrop-filter` there.

## Icons

Framework7 Icons, MIT License, copyright (c) 2016 Vladimir Kharlampidi. See `registry/lustre/icons/LICENSE`.
