import * as React from "react"

import { cn } from "@/lib/utils"
import type { IconName } from "@/registry/lustre/lib/icon-names"

type IconProps = Omit<React.ComponentProps<"i">, "children"> & {
  /** Semantic icon name. The icon set behind it can change without touching call sites. */
  name: IconName
  /** sm = 14px, md = 16px, lg = 20px */
  size?: "sm" | "md" | "lg"
}

/**
 * An icon named by meaning. Decorative by default: put an aria-label on the
 * button or link that contains it.
 */
function Icon({ name, size = "md", className, ...props }: IconProps) {
  return (
    <i
      aria-hidden="true"
      data-icon={name}
      data-size={size === "md" ? undefined : size}
      className={cn("lu-icon", className)}
      {...props}
    />
  )
}

type IconTileProps = React.ComponentProps<"span"> & {
  name: IconName
  tone?: "blue" | "violet" | "green" | "orange" | "pink" | "ink"
}

/** A 24px coloured tile with a white icon, for app-style list rows. */
function IconTile({ name, tone = "blue", className, ...props }: IconTileProps) {
  return (
    <span
      data-tone={tone === "blue" ? undefined : tone}
      className={cn("lu-tile", className)}
      {...props}
    >
      <Icon name={name} size="sm" />
    </span>
  )
}

export { Icon, IconTile }
export type { IconName }
