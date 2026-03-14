import { Skeleton } from "@/components/ui/skeleton";

export default function CheckoutLoading() {
  return (
    <main className="site-container py-8">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 w-full rounded-[1.75rem]" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-[1.75rem]" />
      </div>
    </main>
  );
}
