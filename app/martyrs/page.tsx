import type { Metadata } from "next";
import { MartyrArchive } from "@/components/martyr-archive";
import { getMartyrs } from "@/lib/martyrs";
import { serializeMartyrs } from "@/lib/serialize";

export const metadata: Metadata = {
  title: "Martyr Archive",
  description: "Browse all documented Bangladesh July movement martyr profiles."
};

export const dynamic = "force-dynamic";

export default async function MartyrsPage() {
  const martyrs = serializeMartyrs(await getMartyrs());

  return (
    <main className="container py-10">
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-secondary">Archive</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">All martyrs</h1>
        <p className="mt-4 leading-7 text-muted-foreground">
          Browse every documented profile. Search can be added client-side or server-side as the archive grows.
        </p>
      </div>
      <MartyrArchive martyrs={martyrs} />
    </main>
  );
}
