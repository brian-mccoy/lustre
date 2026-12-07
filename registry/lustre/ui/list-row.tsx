import * as React from "react"

import { cn } from "@/lib/utils"

/** A vertical list of rows inside a Glass sheet. */
function List({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="list" className={cn("lu-list", className)} {...props} />
}

/** A section heading above a group of rows, such as "Suggested". */
function ListLabel({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="list-label" className={cn("lu-list-label", className)} {...props} />
}

type ListRowProps = React.ComponentProps<"button"> & {
  /** Marks the one selected row in the list. It becomes a raised chip. */
  selected?: boolean
}

/** A 40px row: icon tile, name, optional ListRowMeta on the right. */
function ListRow({ selected = false, className, type = "button", ...props }: ListRowProps) {
  return (
    <button
      type={type}
      data-slot="list-row"
      aria-current={selected ? "true" : undefined}
      className={cn("lu-row", className)}
      {...props}
    />
  )
}

/** Trailing text in a row, such as "Application". */
function ListRowMeta({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="list-row-meta" className={cn("lu-row-meta", className)} {...props} />
}

export { List, ListLabel, ListRow, ListRowMeta }
