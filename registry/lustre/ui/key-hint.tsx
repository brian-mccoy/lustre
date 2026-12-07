import * as React from "react"

import { cn } from "@/lib/utils"

type KeyHintProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The action, in sentence case: "Open", "Show in Finder". */
  label: string
  /** Keys in the order they are pressed: ["⌘", "↵"]. */
  keys: string[]
}

/** An action label followed by the keys that trigger it. */
function KeyHint({ label, keys, className, ...props }: KeyHintProps) {
  return (
    <span data-slot="key-hint" className={cn("lu-hint", className)} {...props}>
      {label}
      {keys.map((key, i) => (
        <kbd key={`${key}-${i}`} className="lu-key">
          {key}
        </kbd>
      ))}
    </span>
  )
}

export { KeyHint }
