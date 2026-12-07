import * as React from "react"

import { cn } from "@/lib/utils"
import { Icon } from "@/registry/lustre/ui/icon"

type SearchFieldProps = Omit<React.ComponentProps<"input">, "type"> & {
  /** Accessible name for the input. Defaults to the placeholder. */
  label?: string
}

/**
 * The 56px search field at the top of a launcher. It has no box of its own:
 * the glass is its background. Follow it with a GlassDivider when a list sits below.
 */
function SearchField({ label, placeholder, className, ...props }: SearchFieldProps) {
  return (
    <div data-slot="search-field" className={cn("lu-search", className)}>
      <Icon name="search" size="lg" />
      <input type="text" aria-label={label ?? placeholder} placeholder={placeholder} {...props} />
    </div>
  )
}

export { SearchField }
