import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding font-medium whitespace-nowrap no-underline transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/70 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-ink text-white hover:bg-ink-soft",
        outline: "border-input bg-white text-ink hover:border-ink",
        secondary: "bg-tint text-ink hover:bg-ink-50",
        ghost: "text-graphite hover:bg-tint hover:text-ink",
        destructive: "border-[#f4c3ca] bg-pen-soft text-pen-dark hover:border-pen",
        pen: "bg-pen text-white hover:bg-pen-dark",
        light: "bg-white text-ink hover:bg-hl",
        success: "border-[#bfe0cc] bg-ok-soft text-ok",
        link: "text-ink underline decoration-rule underline-offset-[3px] hover:decoration-pen",
      },
      size: {
        default: "h-10 gap-2 px-[18px] text-[15px]",
        sm: "h-8 gap-1.5 px-3 text-[13.5px] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-[22px] text-base",
        icon: "size-[38px] text-graphite hover:bg-tint hover:text-ink [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
