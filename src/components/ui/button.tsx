import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex transform-gpu items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-transparent font-semibold transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-300 ease-[var(--ease-default)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.992]",
  {
    variants: {
      variant: {
        default:
          "bg-[linear-gradient(135deg,hsl(var(--primary)),hsl(164_58%_24%))] text-primary-foreground shadow-sm hover:-translate-y-0.5 hover:shadow-md",
        secondary:
          "bg-secondary/90 text-secondary-foreground hover:bg-secondary/75",
        outline:
          "border-border/80 bg-white/78 text-foreground shadow-sm hover:border-primary/20 hover:bg-white",
        ghost: "text-foreground hover:bg-secondary/65 hover:text-foreground",
        link: "h-auto rounded-none p-0 text-primary underline-offset-4 hover:underline",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/92",
        accent:
          "bg-accent/18 text-accent-foreground border-accent/20 hover:bg-accent/26",
      },
      size: {
        default: "h-12 px-5 text-sm",
        sm: "h-10 px-4 text-sm",
        lg: "h-13 px-6 text-[0.95rem]",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  suppressHydrationWarning,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...(!asChild
        ? {
            suppressHydrationWarning: suppressHydrationWarning ?? true,
          }
        : {})}
      {...props}
    />
  );
}

export { Button, buttonVariants };
