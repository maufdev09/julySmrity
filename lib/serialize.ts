import type { Martyr } from "@/types/martyr";

type DatedRecord = Omit<Martyr, "date" | "createdAt"> & {
  date: Date;
  createdAt: Date;
};

export function serializeMartyr<T extends DatedRecord>(martyr: T): Omit<T, "date" | "createdAt"> & Martyr {
  const serialized = {
    ...martyr,
    date: martyr.date.toISOString(),
    createdAt: martyr.createdAt.toISOString()
  };

  return serialized;
}

export function serializeMartyrs<T extends DatedRecord>(martyrs: T[]) {
  return martyrs.map(serializeMartyr);
}
