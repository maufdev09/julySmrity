import nextDynamic from "next/dynamic";
import { HomeHero } from "@/components/home-hero";
import { MapSkeleton } from "@/components/map-skeleton";
import { MartyrCard } from "@/components/martyr-card";
import { getMartyrs } from "@/lib/martyrs";
import { serializeMartyrs } from "@/lib/serialize";

const MartyrsMap = nextDynamic(
  () => import("@/components/martyrs-map").then((mod) => mod.MartyrsMap),
  {
    ssr: false,
    loading: () => <MapSkeleton />,
  },
);

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const martyrs = serializeMartyrs(await getMartyrs());

  return (
    <main>
      <HomeHero count={martyrs.length} />
      <section id="documentary" className="border-b bg-white/72 py-10 md:py-14">
        <div className="container">
          <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-secondary">
                Documentary
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">
                Witness the July movement
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground">
              A video record of the movement, placed alongside the archive so
              visitors can move from testimony to the mapped profiles.
            </p>
          </div>
          <div className="overflow-hidden rounded-lg border bg-foreground shadow-soft">
            <div className="aspect-video">
              <iframe
                className="h-full w-full"
                src="https://www.youtube.com/embed/dt2-E-RkGVI?si=1YtBCVyIVA0WN7bZ&amp;start=13"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      </section>
      <section id="map" className="container py-10 md:py-14">
        <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-secondary">
              Interactive archive
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Explore by location
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            Select a marker to see a short profile, then open the full story
            page for timeline, map preview, and nearby profiles.
          </p>
        </div>
        <MartyrsMap martyrs={martyrs} />
      </section>
      <section className="container pb-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
              Recent records
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Martyr profiles
            </h2>
          </div>
        </div>
        {martyrs.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {martyrs.slice(0, 6).map((martyr) => (
              <MartyrCard key={martyr.id} martyr={martyr} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border bg-white/82 p-8 text-center text-muted-foreground shadow-soft">
            No martyr profiles have been added yet. Use the admin panel to add
            the first record.
          </div>
        )}
      </section>
    </main>
  );
}
