import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl space-y-4", className)}>
      <p className="text-primary text-sm font-medium tracking-[0.24em] uppercase">
        {eyebrow}
      </p>
      <h2 className="headline-text text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <p className="body-text text-muted-foreground text-base leading-8">
        {description}
      </p>
    </div>
  );
}
