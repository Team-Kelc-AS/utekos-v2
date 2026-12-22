import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-semibold tracking-[0.01em] whitespace-nowrap shadow-[inset_0_1px_0_rgb(240_238_233/0.16),0_2px_8px_-2px_rgb(0_10_9/0.32)] transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "shadow-none hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "shadow-none text-primary underline-offset-4 hover:underline",
        copper:
          "bg-(image:--signature-copper) text-[#fff4e8] [text-shadow:var(--signature-copper-shadow)] shadow-[inset_0_1px_0_rgb(255_244_232/0.38),inset_0_-1px_0_rgb(74_28_0/0.45),0_4px_14px_-4px_rgb(115_44_0/0.7)] [a]:hover:brightness-110",
        glass:
          "border-[rgb(240_238_233/0.24)] bg-[rgb(0_26_24/0.62)] text-[#f0eee9] [backdrop-filter:blur(12px)_saturate(180%)] shadow-[inset_0_1px_0_rgb(240_238_233/0.3),inset_0_-1px_0_rgb(0_10_9/0.4),0_6px_18px_-6px_rgb(0_10_9/0.55)] [a]:hover:bg-[rgb(0_26_24/0.8)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
