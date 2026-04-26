import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { distanceKm } from "@/lib/utils";

export async function getMartyrs() {
  return prisma.martyr.findMany({ orderBy: { date: "desc" } });
}

export async function getMartyr(id: string) {
  const martyr = await prisma.martyr.findUnique({ where: { id } });
  if (!martyr) notFound();
  return martyr;
}

export async function getNearbyMartyrs(id: string, limit = 3) {
  const martyr = await getMartyr(id);
  const martyrs = await getMartyrs();

  return martyrs
    .filter((item) => item.id !== id)
    .map((item) => ({ ...item, distance: distanceKm(martyr, item) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}
