import { Skeleton } from "@/components/ui/skeleton";

export default function DiscoverLoading() {
  return (
    <main className="site-container py-8 md:py-10">
      <Skeleton className="h-64 rounded-[2rem]" />
      <Skeleton className="mt-8 h-52 rounded-[2rem]" />
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-[28rem] rounded-[2rem]" />
        ))}
      </div>
    </main>
  );
}
