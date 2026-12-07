import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * The glass sheet every window, popover and panel is made from.
 *
 * - Do not nest one Glass inside another. Inside glass, use GlassChip and GlassWell.
 * - Do not put backdrop-filter, filter or opacity below 1 on Glass or its ancestors:
 *   the bevel band and the core must both see what is behind the sheet.
 */
function Glass({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="glass" className={cn("lu-glass", className)} {...props} />
}

/** A raised surface on glass: the selected or pressable thing. */
function GlassChip({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-chip"
      className={cn("lu-chip rounded-[var(--radius-row)]", className)}
      {...props}
    />
  )
}

/** A recessed block on glass, for code and other set-in content. */
function GlassWell({ className, ...props }: React.ComponentProps<"pre">) {
  return <pre data-slot="glass-well" className={cn("lu-well", className)} {...props} />
}

/** Inline code on glass. */
function GlassCode({ className, ...props }: React.ComponentProps<"code">) {
  return <code data-slot="glass-code" className={cn("lu-well", className)} {...props} />
}

/** A 1px separator on glass. */
function GlassDivider({ className, ...props }: React.ComponentProps<"hr">) {
  return <hr data-slot="glass-divider" className={cn("lu-divider", className)} {...props} />
}

export { Glass, GlassChip, GlassWell, GlassCode, GlassDivider }
