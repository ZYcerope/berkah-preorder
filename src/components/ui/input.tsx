import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "border-input/90 placeholder:text-muted-foreground/90 focus-visible:ring-ring focus-visible:border-primary/30 flex h-12 w-full rounded-2xl border bg-white/82 px-4 py-3 text-[0.95rem] shadow-[inset_0_1px_0_hsl(var(--background)_/_0.9)] transition-all file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
