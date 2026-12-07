# Lustre

A glass design system for Tauri apps, distributed as a [shadcn](https://ui.shadcn.com) registry. React, TypeScript, Tailwind v4.

Lustre is a thick, refracting glass material (a lightly blurred bevel band around a frosted core) with the tokens, system type, surfaces and icons that sit on it.

## Agent skill

Install the Lustre skill globally so coding agents know how to add and use it in any repo:

```sh
npx skills add git@github.com:brian-mccoy/lustre.git --skill lustre -g
```

Update it later with `npx skills update -g`.

## What is in the registry

| Item | Type | What you get |
|---|---|---|
| `lustre-theme` | theme | Every Lustre token as a CSS variable, light and dark, plus shadcn's own variables mapped onto them |
| `lustre-glass` | stylesheet | `src/styles/lustre.css`: the glass sheet, glass border, chip, well, divider, rows, search field, key hints |
| `icon` | component | `<Icon name="search" />`, `<IconTile />`, and `src/styles/lustre-icons.css` |
| `glass` | component | `<Glass>`, `<GlassChip>`, `<GlassWell>`, `<GlassCode>`, `<GlassDivider>` |
| `list-row` | component | `<List>`, `<ListLabel>`, `<ListRow selected>`, `<ListRowMeta>` |
| `search-field` | component | `<SearchField>` |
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

## Updating an app

Lustre splits into two kinds of file.

- **Foundation: never edit in an app.** The theme variables, `lustre.css` and `lustre-icons.css`. Update with `npx shadcn@latest add @lustre/lustre-glass @lustre/icon --overwrite`.
- **Components: yours to edit.** Everything under `components/ui`. Re-pull one with `--overwrite` only when you want the registry's version back; local edits to that file are replaced.

## Changing Lustre

- **A token:** edit `tokens.json`, then `npm run tokens:build`. This regenerates `registry.json`.
- **The material:** edit `registry/lustre/styles/lustre.css`.
- **An icon, or the whole set:** replace SVGs in `registry/lustre/icons` (the file name is the icon's semantic name), then `npm run icons:build`. No call sites change.
- **A component:** edit it under `registry/lustre/ui`, and add new ones to the `items` list in `scripts/build-registry.py`.

## Rules for the glass

- Do not nest one `Glass` in another. Inside glass, use the chip and well surfaces.
- Do not put `backdrop-filter`, `filter` or `opacity` below 1 on a `Glass` or any ancestor. The two layers must both see what is behind the sheet.
- Keep the `-webkit-backdrop-filter` lines. Tauri on macOS renders with WebKit.
- The glass blurs web content behind the sheet. To blur the desktop behind a transparent Tauri window, that is a native window effect configured in Tauri, separate from this CSS.

## Icons

Framework7 Icons, MIT License, copyright (c) 2016 Vladimir Kharlampidi. See `registry/lustre/icons/LICENSE`.
