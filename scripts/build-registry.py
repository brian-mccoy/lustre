"""Writes registry.json from tokens.json.

Usage: python3 scripts/build-registry.py tokens.json registry.json https://brian-mccoy.github.io/lustre

The base URL is where the registry is hosted. Items that depend on other
Lustre items reference them by full URL, so it has to be right.
"""
import json
import sys

tokens_path, out_path, base = sys.argv[1], sys.argv[2], sys.argv[3].rstrip("/")
tokens = json.load(open(tokens_path, encoding="utf-8"))


def url(name):
    return f"{base}/r/{name}.json"


light, dark = {}, {}

# Lustre's "accent" maps onto shadcn's "primary"; shadcn's own "accent" is a hover surface.
skip = {"accent", "on-accent", "backdrop"}
for family in ("color", "shadow"):
    for t in tokens[family]["tokens"]:
        if t["name"] in skip:
            continue
        v = t["value"]
        if isinstance(v, str):
            light[t["name"]] = v
        else:
            light[t["name"]] = v["light"]
            if v.get("dark", v["light"]) != v["light"]:
                dark[t["name"]] = v["dark"]

for family in ("spacing", "radius"):
    for t in tokens[family]["tokens"]:
        light[t["name"]] = t["value"]

# Backdrop-filter amounts: fold the "-dark" variants into the dark theme.
for t in tokens["material"]["tokens"]:
    if t["name"].endswith("-dark"):
        dark[t["name"][: -len("-dark")]] = t["value"]
    else:
        light[t["name"]] = t["value"]

light["on-tile"] = "#ffffff"
light["lu-font-sans"] = tokens["type"]["families"]["sans"]
light["lu-font-mono"] = tokens["type"]["families"]["mono"]

# shadcn's own variable names, so stock shadcn components pick up the look.
shadcn_light = {
    "background": light["ground"],
    "foreground": light["fg"],
    "card": light["glass-tint-top"],
    "card-foreground": light["fg"],
    "popover": light["glass-tint-top"],
    "popover-foreground": light["fg"],
    "primary": "#2f6bff",
    "primary-foreground": "#ffffff",
    "secondary": light["chip"],
    "secondary-foreground": light["fg"],
    "muted": light["well"],
    "muted-foreground": light["fg-muted"],
    "accent": light["chip-hover"],
    "accent-foreground": light["fg"],
    "destructive": "#d92d20",
    "border": light["divider"],
    "input": light["divider"],
    "ring": "#2f6bff",
    "radius": "0.625rem",
}
shadcn_dark = {
    "background": dark["ground"],
    "foreground": dark["fg"],
    "card": dark["glass-tint-top"],
    "card-foreground": dark["fg"],
    "popover": dark["glass-tint-top"],
    "popover-foreground": dark["fg"],
    "primary": "#6f9bff",
    "primary-foreground": "#0a0c10",
    "secondary": dark["chip"],
    "secondary-foreground": dark["fg"],
    "muted": dark["well"],
    "muted-foreground": dark["fg-muted"],
    "accent": dark["chip-hover"],
    "accent-foreground": dark["fg"],
    "destructive": "#ff6b5e",
    "border": dark["divider"],
    "input": dark["divider"],
    "ring": "#6f9bff",
}
light = {**shadcn_light, **light}
dark = {**shadcn_dark, **dark}

ui = "registry/lustre/ui"
items = [
    {
        "name": "lustre-theme",
        "type": "registry:theme",
        "title": "Lustre theme",
        "description": "Lustre tokens as CSS variables for light and dark, plus a mapping onto shadcn's variable names.",
        "cssVars": {"light": light, "dark": dark},
    },
    {
        "name": "lustre-glass",
        "type": "registry:item",
        "title": "Lustre glass stylesheet",
        "description": "The glass material and its surfaces as one stylesheet. Not meant to be edited in an app.",
        "registryDependencies": [url("lustre-theme")],
        "files": [
            {"path": "registry/lustre/styles/lustre.css", "type": "registry:file", "target": "src/styles/lustre.css"}
        ],
    },
    {
        "name": "tauri-window",
        "type": "registry:item",
        "title": "Tauri window",
        "description": "A macOS Tauri window that is one glass sheet: native Liquid Glass, drag anywhere to move, border to resize.",
        "docs": "More setup is needed (Cargo dependencies, tauri.conf.json, a few calls): see https://github.com/brian-mccoy/lustre#glass-windows-in-tauri",
        "registryDependencies": [url("lustre-glass")],
        "files": [
            {"path": "registry/lustre/tauri/lustre_window.rs", "type": "registry:file", "target": "~/src-tauri/src/lustre_window.rs"},
            {"path": "registry/lustre/lib/lustre-window.ts", "type": "registry:lib"},
            {"path": "registry/lustre/styles/lustre-window.css", "type": "registry:file", "target": "src/styles/lustre-window.css"},
        ],
    },
    {
        "name": "icon",
        "type": "registry:ui",
        "title": "Icon",
        "description": "Icons named by meaning, drawn from SVGs as CSS masks. Current set: Framework7 Icons.",
        "registryDependencies": ["utils", url("lustre-glass")],
        "files": [
            {"path": f"{ui}/icon.tsx", "type": "registry:ui"},
            {"path": "registry/lustre/lib/icon-names.ts", "type": "registry:lib"},
            {"path": "registry/lustre/styles/lustre-icons.css", "type": "registry:file", "target": "src/styles/lustre-icons.css"},
        ],
    },
    {
        "name": "glass",
        "type": "registry:ui",
        "title": "Glass",
        "description": "The glass sheet, plus chip, well, code and divider surfaces.",
        "registryDependencies": ["utils", url("lustre-glass")],
        "files": [{"path": f"{ui}/glass.tsx", "type": "registry:ui"}],
    },
    {
        "name": "list-row",
        "type": "registry:ui",
        "title": "List row",
        "description": "A launcher or menu row, one or two lines, with a selected state and an optional trailing action.",
        "registryDependencies": ["utils", url("lustre-glass")],
        "files": [{"path": f"{ui}/list-row.tsx", "type": "registry:ui"}],
    },
    {
        "name": "search-field",
        "type": "registry:ui",
        "title": "Search field",
        "description": "The 56px search field at the top of a launcher.",
        "registryDependencies": ["utils", url("lustre-glass"), url("icon")],
        "files": [{"path": f"{ui}/search-field.tsx", "type": "registry:ui"}],
    },
    {
        "name": "field",
        "type": "registry:ui",
        "title": "Field",
        "description": "A labelled form field: a recessed input that brightens on focus.",
        "registryDependencies": ["utils", url("lustre-glass")],
        "files": [{"path": f"{ui}/field.tsx", "type": "registry:ui"}],
    },
    {
        "name": "key-hint",
        "type": "registry:ui",
        "title": "Key hint",
        "description": "An action label followed by the keys that trigger it.",
        "registryDependencies": ["utils", url("lustre-glass")],
        "files": [{"path": f"{ui}/key-hint.tsx", "type": "registry:ui"}],
    },
    {
        "name": "launcher",
        "type": "registry:block",
        "title": "Launcher",
        "description": "A Raycast-style launcher: search field, suggested list and a footer with key hints.",
        "registryDependencies": [url(n) for n in ("glass", "icon", "list-row", "search-field", "key-hint")],
        "files": [{"path": "registry/lustre/blocks/launcher.tsx", "type": "registry:component"}],
    },
]

registry = {
    "$schema": "https://ui.shadcn.com/schema/registry.json",
    "name": "lustre",
    "homepage": base,
    "items": items,
}
json.dump(registry, open(out_path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print(f"Wrote {len(items)} items to {out_path}; {len(light)} light vars, {len(dark)} dark vars")
