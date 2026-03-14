import { Skeleton } from "@/components/ui/skeleton";

export default function StoreLoading() {
  return (
    <main className="site-container py-8">
      <div className="space-y-8">
        <div className="border-border/70 rounded-[2rem] border bg-white/85 p-6">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="mt-4 h-12 w-2/3" />
          <Skeleton className="mt-3 h-5 w-full" />
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-[1.5rem]" />
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-72 w-full rounded-[1.75rem]" />
          ))}
        </div>
      </div>
    </main>
  );
}
