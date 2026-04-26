import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="container space-y-6 py-10">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-[420px] w-full" />
    </main>
  );
}
