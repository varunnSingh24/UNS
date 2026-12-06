import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

// shadcn/ui-style button, re-skinned for the Urban Nova palette.
const buttonVariants = cva(
  "group/btn relative inline-flex items-center justify-center gap-3 whitespace-nowrap text-[0.7rem] font-medium uppercase tracking-[0.22em] transition-[background-color,color,border-color,opacity] duration-500 ease-luxe disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        gold: "bg-champagne text-obsidian hover:bg-champagne-soft",
        outline: "border border-alabaster/25 text-alabaster hover:border-champagne hover:text-champagne",
        ghost: "text-alabaster hover:text-champagne",
        light: "bg-alabaster text-obsidian hover:bg-champagne",
      },
      size: {
        sm: "h-10 px-5",
        md: "h-12 px-7",
        lg: "h-14 px-9",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "gold", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  }
);
Button.displayName = "Button";

export { buttonVariants };
