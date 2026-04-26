"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { MartyrCard } from "@/components/martyr-card";
import { Input } from "@/components/ui/input";
import type { Martyr } from "@/types/martyr";

export function MartyrArchive({ martyrs }: { martyrs: Martyr[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return martyrs;
    return martyrs.filter((martyr) =>
      [martyr.name, martyr.location, martyr.description].some((value) => value.toLowerCase().includes(term))
    );
  }, [martyrs, query]);

  return (
    <>
      <div className="mb-6 flex max-w-md items-center gap-2 rounded-lg border bg-white px-3 shadow-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          className="border-0 px-0 shadow-none focus-visible:ring-0"
          placeholder="Search profiles..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((martyr) => (
          <MartyrCard key={martyr.id} martyr={martyr} />
        ))}
      </div>
      {!filtered.length && (
        <div className="rounded-lg border bg-white/82 p-8 text-center text-muted-foreground shadow-soft">
          No profiles matched your search.
        </div>
      )}
    </>
  );
}
