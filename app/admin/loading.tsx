import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="border-border/70 rounded-[1.5rem] border bg-white/85 p-5"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-18" />
            <Skeleton className="mt-3 h-4 w-full" />
          </div>
        ))}
      </div>

      <div className="border-border/70 rounded-[1.75rem] border bg-white/85 p-6">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="mt-4 h-11 w-full" />
        <div className="mt-6 grid gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-[1.25rem]" />
          ))}
        </div>
      </div>
    </div>
  );
}
