"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast rounded-[1.4rem] border border-border/85 bg-white/92 text-foreground shadow-md backdrop-blur-xl",
          title: "font-display text-sm font-semibold tracking-[-0.01em]",
          description: "text-sm leading-6 text-muted-foreground",
          actionButton:
            "bg-primary text-primary-foreground hover:bg-primary/92",
          cancelButton:
            "bg-secondary text-secondary-foreground hover:bg-secondary/84",
          closeButton:
            "border-border bg-white text-muted-foreground hover:text-foreground",
        },
      }}
      {...props}
    />
  );
}
