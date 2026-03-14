import { Skeleton } from "@/components/ui/skeleton";

export default function OrderLoading() {
  return (
    <main className="site-container py-8">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="mt-3 h-5 w-80 max-w-full" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <Skeleton className="h-80 w-full rounded-[1.75rem]" />
        <div className="space-y-6">
          <Skeleton className="h-52 w-full rounded-[1.75rem]" />
          <Skeleton className="h-80 w-full rounded-[1.75rem]" />
        </div>
      </div>
    </main>
  );
}
