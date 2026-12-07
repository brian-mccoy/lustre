# Lustre design

## Intent

Desktop utility UI (launchers, popovers, panels, note windows) for Tauri apps, made of one thick, refracting glass. It should read as a physical sheet with an edge, not a translucent rectangle, and feel at home on macOS.

## The material

`.lu-glass` is one element with two backdrop layers.

| Layer | Pseudo-element | Treatment | Why |
|---|---|---|---|
| Bevel band (outer 6px) | `::before` | 4px blur, strong saturation, brightness shift; sheen, rim highlights, drop shadow | Shapes still show through, so the edge looks like it bends light |
| Frosted core | `::after` | 18px blur, saturation, vertical tint gradient, top rim | A calm ground for text |

Light is milky white and brightens the bevel; dark is smoked and dims it. Rim highlights are brightest on top, as if lit from above.

Consequences:

- Glass is never nested, and no ancestor may have `backdrop-filter`, `filter` or `opacity` below 1, or the layers lose sight of the backdrop.
- `-webkit-backdrop-filter` is required for WebKit (Tauri on macOS).
- It blurs web content only. See below for windows.

## Glass windows

A window over the desktop cannot use the CSS blur: WebKit samples the desktop only incidentally and keeps stale colours. `tauri-window` therefore puts a clear-style `NSGlassEffectView` under the page, turns both backdrop filters off, and keeps Lustre's tints and rims on top.

- Clear glass shows what is behind in the bevel but hardly blurs, so a window's core tints are more opaque than the in-page ones.
- White highlights vanish over a white window: the light bevel gets a faint dark fill, and the core a 1px edge (`--glass-core-border`).

- The system window shadow outlines whatever the window draws, so it is off. The sheet draws a small shadow of its own, and the native glass is clipped to the sheet.
- Borderless windows have a thin, unreliable resize area. The window has an 8px invisible margin and resizes from there and the outer 10px of the sheet.
- A transparent window passes clicks through empty pixels unless `ignoresMouseEvents` is set explicitly.

## Surfaces on glass

- **Chip**: raised. Selected row, key cap.
- **Well**: recessed. Inline code and code blocks.
- **Divider**: 1px, under the search field and above the footer.
- **Hover**: a faint fill, weaker than selection.

## Colour

`tokens.json` holds every value with its usage note.

- Text is `fg` / `fg-muted`. `ground` is the opaque page where there is no glass.
- Accent blue (`#2f6bff` light, `#6f9bff` dark) is for focus rings, checked controls and links; it passes 3:1 on both tints.
- Spectrum hues are identity colours. Only blue and violet work as icon tiles; pink, orange and teal are for backdrops, with darker `tile-*` colours for white icons.
- `backdrop` is for previews only.

The theme also fills shadcn's variable names so stock components match. Lustre's accent becomes `--primary`, because shadcn's `--accent` means a hover surface.

## Type, space, shape

- System sans and mono; no web fonts.
- Scale: title 24, search 17, body 14, row and code 13, label 12, caption 11.
- Spacing: 4, 8, 12, 16, 24px.
- Corners are concentric: sheet 28, core 22 (sheet minus bevel), then row 10, tile 7, chip 6.
- Fixed heights: search field 56px, list row 40px.

## Interaction and accessibility

- Keyboard first: arrows and Enter in the launcher, key hints naming the shortcuts.
- A 2px `--ring` outline on focused rows and the search input.
- Selection is exposed as `aria-current`; icons are `aria-hidden`; the search input is always labelled.

## Icons

Named by what they mean, drawn as CSS masks in `currentColor`. The set (currently Framework7 Icons, MIT) can be swapped by replacing SVGs under the same names.

## Distribution

A shadcn registry, so apps own the source. Two tiers:

- **Foundation** (theme, `lustre.css`, `lustre-icons.css`): never edited in apps, so it can be overwritten to update.
- **Components**: copied in to be edited.

## Current limits

- The type scale in `tokens.json` is not exported as variables; `lustre.css` repeats the sizes.
- `--primary`, `--ring` and `--destructive` values are literals in `scripts/build-registry.py`, not read from `tokens.json`.
