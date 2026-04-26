import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TiltCard } from "@/components/tilt-card";
import { formatDate } from "@/lib/utils";
import type { Martyr } from "@/types/martyr";

export function MartyrCard({ martyr }: { martyr: Martyr }) {
  return (
    <TiltCard>
      <Link href={`/martyrs/${martyr.id}`} className="block">
        <Card className="h-full overflow-hidden bg-white/86 shadow-soft backdrop-blur transition hover:border-primary/40">
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image src={martyr.image} alt={martyr.name} fill className="object-cover transition duration-500 hover:scale-105" />
          </div>
          <CardContent className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-semibold leading-tight">{martyr.name}</h3>
              <Badge>Profile</Badge>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                {martyr.location}
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-secondary" />
                {formatDate(martyr.date)}
              </p>
            </div>
            <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{martyr.description}</p>
          </CardContent>
        </Card>
      </Link>
    </TiltCard>
  );
}
