import * as React from "react"

import { Glass, GlassDivider } from "@/registry/lustre/ui/glass"
import { Icon, IconTile, type IconName } from "@/registry/lustre/ui/icon"
import { KeyHint } from "@/registry/lustre/ui/key-hint"
import { List, ListLabel, ListRow, ListRowMeta } from "@/registry/lustre/ui/list-row"
import { SearchField } from "@/registry/lustre/ui/search-field"

type LauncherItem = {
  id: string
  name: string
  kind: string
  icon: IconName
  tone?: React.ComponentProps<typeof IconTile>["tone"]
}

const sampleItems: LauncherItem[] = [
  { id: "browser", name: "Browser", kind: "Application", icon: "browser" },
  { id: "messages", name: "Messages", kind: "Application", icon: "messages", tone: "green" },
  { id: "calendar", name: "Calendar", kind: "Application", icon: "calendar", tone: "orange" },
  { id: "terminal", name: "Terminal", kind: "Application", icon: "terminal", tone: "ink" },
  { id: "music", name: "Music", kind: "Application", icon: "music", tone: "violet" },
  { id: "passwords", name: "Passwords", kind: "Application", icon: "lock", tone: "pink" },
]

type LauncherProps = {
  items?: LauncherItem[]
  /** Shown at the left of the footer. */
  appName?: string
  onOpen?: (item: LauncherItem) => void
}

/**
 * A Raycast-style launcher: search field, suggested list, footer with key hints.
 * Keyboard focus stays in the search field; the arrow keys move the selection.
 */
function Launcher({ items = sampleItems, appName = "Launcher", onOpen }: LauncherProps) {
  const [query, setQuery] = React.useState("")
  const [selected, setSelected] = React.useState(0)

  const results = items.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase())
  )
  const active = Math.min(selected, Math.max(results.length - 1, 0))

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setSelected(Math.min(active + 1, results.length - 1))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setSelected(Math.max(active - 1, 0))
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault()
      onOpen?.(results[active])
    }
  }

  return (
    <Glass className="w-[580px] max-w-full" onKeyDown={onKeyDown}>
      <SearchField
        placeholder="Search apps or calculate…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setSelected(0)
        }}
        autoFocus
      />
      <GlassDivider />
      <List>
        <ListLabel>{query ? "Results" : "Suggested"}</ListLabel>
        {results.map((item, index) => (
          <ListRow
            key={item.id}
            selected={index === active}
            tabIndex={-1}
            // Keep focus in the search field when a row is clicked.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setSelected(index)}
            onClick={() => onOpen?.(item)}
          >
            <IconTile name={item.icon} tone={item.tone} />
            {item.name}
            <ListRowMeta>{item.kind}</ListRowMeta>
          </ListRow>
        ))}
        {results.length === 0 && <ListLabel>No matches</ListLabel>}
      </List>
      <GlassDivider />
      <div className="flex h-10 items-center justify-between px-4">
        <span className="flex items-center gap-2 text-xs font-semibold">
          <Icon name="search" size="sm" />
          {appName}
        </span>
        <span className="flex items-center gap-4">
          <KeyHint label="Open" keys={["↵"]} />
          <KeyHint label="Show in Finder" keys={["⌘", "↵"]} />
        </span>
      </div>
    </Glass>
  )
}

export { Launcher }
export type { LauncherItem }
