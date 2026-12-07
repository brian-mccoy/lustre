import * as React from "react"

import { cn } from "@/lib/utils"

const FieldContext = React.createContext<string | undefined>(undefined)

type FieldProps = Omit<React.ComponentProps<"div">, "id"> & {
  /** The id of the input, shared with its label. Generated when omitted. */
  id?: string
}

/** A label above an input. It ties FieldLabel to FieldInput by id. */
function Field({ id, className, ...props }: FieldProps) {
  const generatedId = React.useId()
  return (
    <FieldContext.Provider value={id ?? generatedId}>
      <div data-slot="field" className={cn("lu-field", className)} {...props} />
    </FieldContext.Provider>
  )
}

/** The field's label. Inside a Field it points at the FieldInput. */
function FieldLabel({ htmlFor, className, ...props }: React.ComponentProps<"label">) {
  const fieldId = React.useContext(FieldContext)
  return (
    <label
      data-slot="field-label"
      htmlFor={htmlFor ?? fieldId}
      className={cn("lu-field-label", className)}
      {...props}
    />
  )
}

/**
 * A 36px text input: a recessed fill that brightens on focus, with an inner
 * hairline in the focus colour. Set its id on the Field, not here, so the
 * label follows it.
 */
function FieldInput({ id, type = "text", className, ...props }: React.ComponentProps<"input">) {
  const fieldId = React.useContext(FieldContext)
  return (
    <input
      type={type}
      data-slot="field-input"
      id={id ?? fieldId}
      className={cn("lu-field-input", className)}
      {...props}
    />
  )
}

export { Field, FieldInput, FieldLabel }
