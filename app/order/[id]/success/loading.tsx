import { Skeleton } from "@/components/ui/skeleton";

export default function OrderSuccessLoading() {
  return (
    <main className="site-container py-8">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Skeleton className="h-[28rem] w-full rounded-[1.75rem]" />
        <Skeleton className="h-72 w-full rounded-[1.75rem]" />
      </div>
    </main>
  );
}
