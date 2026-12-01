import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-ink text-white",
        gray: "bg-[#eef0f4] text-graphite",
        blue: "bg-ink-50 text-ink",
        green: "bg-ok-soft text-ok",
        amber: "bg-hl-soft text-[#7a5a00]",
        red: "bg-pen-soft text-pen-dark",
        violet: "bg-[#ece7f6] text-[#4a2f86]",
        outline: "border-border text-foreground",
      },
    },
    defaultVariants: {
      variant: "gray",
    },
  }
)

function Badge({
  className,
  variant = "gray",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
