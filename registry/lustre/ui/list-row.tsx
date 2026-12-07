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
  /** Marks the one selected row in the list. It gets a flat fill. */
  selected?: boolean
  /**
   * A preview line under the title. Makes the row two lines (52px): the
   * children become the title, and both lines truncate with an ellipsis.
   */
  description?: React.ReactNode
  /** A ListRowAction shown at the trailing end on hover, focus and selection. */
  action?: React.ReactNode
}

/**
 * A row that opens its item. The row is a wrapper holding a button that fills
 * it, plus an optional action button on top of its trailing end. `className`
 * goes to the wrapper; every other prop goes to the main button.
 *
 * One line (40px): icon tile, name, optional ListRowMeta on the right.
 * Two lines (52px): pass `description`.
 */
function ListRow({
  selected = false,
  description,
  action,
  className,
  type = "button",
  children,
  ...props
}: ListRowProps) {
  const twoLine = description != null && description !== false
  const hasAction = action != null && action !== false
  return (
    <div
      data-slot="list-row"
      data-selected={selected ? "" : undefined}
      data-lines={twoLine ? "2" : undefined}
      data-action={hasAction ? "" : undefined}
      className={cn("lu-row", className)}
    >
      <button
        type={type}
        data-slot="list-row-main"
        aria-current={selected ? "true" : undefined}
        className="lu-row-main"
        {...props}
      >
        {twoLine ? (
          <span className="lu-row-text">
            <span className="lu-row-title">{children}</span>
            <span className="lu-row-preview">{description}</span>
          </span>
        ) : (
          children
        )}
      </button>
      {hasAction ? action : null}
    </div>
  )
}

/** Trailing text in a row, such as "Application". */
function ListRowMeta({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="list-row-meta" className={cn("lu-row-meta", className)} {...props} />
}

type ListRowActionProps = Omit<React.ComponentProps<"button">, "aria-label"> & {
  /** The action's name, such as "Delete note". The button shows only an icon. */
  "aria-label": string
}

/** An icon button for a row's `action` slot. Put an Icon inside it. */
function ListRowAction({ className, type = "button", ...props }: ListRowActionProps) {
  return (
    <button
      type={type}
      data-slot="list-row-action"
      className={cn("lu-row-action", className)}
      {...props}
    />
  )
}

export { List, ListLabel, ListRow, ListRowAction, ListRowMeta }
