import nextDynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import { MartyrCard } from "@/components/martyr-card";
import { MapSkeleton } from "@/components/map-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getMartyr, getNearbyMartyrs } from "@/lib/martyrs";
import { formatDate } from "@/lib/utils";
import { serializeMartyr, serializeMartyrs } from "@/lib/serialize";

const MartyrsMap = nextDynamic(() => import("@/components/martyrs-map").then((mod) => mod.MartyrsMap), {
  ssr: false,
  loading: () => <MapSkeleton />
});

export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props) {
  const martyr = await getMartyr(params.id);
  return {
    title: martyr.name,
    description: martyr.description,
    openGraph: {
      title: martyr.name,
      description: martyr.description,
      images: [martyr.image]
    }
  };
}

export default async function MartyrDetailsPage({ params }: Props) {
  const [martyrRecord, nearbyRecords] = await Promise.all([getMartyr(params.id), getNearbyMartyrs(params.id)]);
  const martyr = serializeMartyr(martyrRecord);
  const nearby = serializeMartyrs(nearbyRecords);

  return (
    <main>
      <section className="container grid gap-8 py-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg border shadow-soft">
          <Image src={martyr.image} alt={martyr.name} fill priority className="object-cover" />
        </div>
        <div className="space-y-6">
          <Badge className="border-secondary/30 text-secondary">Martyr profile</Badge>
          <div>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{martyr.name}</h1>
            <div className="mt-5 grid gap-3 text-muted-foreground sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                {martyr.location}
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-secondary" />
                {formatDate(martyr.date)}
              </p>
            </div>
          </div>
          <p className="text-lg leading-8 text-muted-foreground">{martyr.description}</p>
          <Button asChild>
            <Link href="/martyrs">Back to archive</Link>
          </Button>
        </div>
      </section>
      <section className="container grid gap-8 pb-14 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="bg-white/86 shadow-soft backdrop-blur">
          <CardContent className="space-y-5 p-6">
            <h2 className="text-2xl font-bold tracking-tight">Timeline</h2>
            <div className="relative space-y-6 border-l pl-6">
              <div>
                <span className="absolute -left-2 mt-1 h-4 w-4 rounded-full border-4 border-white bg-primary shadow" />
                <p className="font-semibold">{formatDate(martyr.date)}</p>
                <p className="mt-2 leading-7 text-muted-foreground">{martyr.description}</p>
              </div>
              <div>
                <span className="absolute -left-2 mt-1 h-4 w-4 rounded-full border-4 border-white bg-secondary shadow" />
                <p className="font-semibold">Documented at {martyr.location}</p>
                <p className="mt-2 leading-7 text-muted-foreground">
                  Coordinates are preserved for the public map and nearby-profile discovery.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">Location preview</h2>
          <MartyrsMap martyrs={[martyr]} heightClass="h-[420px]" interactive={false} />
        </div>
      </section>
      {nearby.length > 0 && (
        <section className="container pb-14">
          <h2 className="mb-5 text-2xl font-bold tracking-tight">Related nearby martyrs</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((item) => (
              <MartyrCard key={item.id} martyr={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
