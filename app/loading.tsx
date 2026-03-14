import { Skeleton } from "@/components/ui/skeleton";

export default function GlobalLoading() {
  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <Skeleton className="h-16 rounded-3xl" />
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Skeleton className="h-[26rem] rounded-[2rem]" />
          <div className="grid gap-6">
            <Skeleton className="h-40 rounded-[2rem]" />
            <Skeleton className="h-40 rounded-[2rem]" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-[2rem]" />
          ))}
        </div>
      </div>
    </main>
  );
}
