import type { LucideIcon } from "lucide-react";

type TrustBadgeProps = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export function TrustBadge({
  title,
  description,
  icon: Icon,
}: TrustBadgeProps) {
  return (
    <article className="surface-card flex h-full gap-4 p-5">
      <span className="bg-primary/8 text-primary inline-flex size-11 shrink-0 items-center justify-center rounded-xl">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="space-y-2">
        <h3 className="text-foreground text-sm font-semibold">{title}</h3>
        <p className="body-text text-muted-foreground text-sm leading-6">
          {description}
        </p>
      </div>
    </article>
  );
}
