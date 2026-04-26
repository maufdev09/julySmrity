"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, MapPinned } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HomeHero({ count }: { count: number }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 80]);

  return (
    <section className="relative overflow-hidden border-b">
      <motion.div
        style={{ y }}
        className="absolute inset-0 -z-10 bg-[linear-gradient(120deg,rgba(0,106,78,0.88),rgba(215,25,32,0.72)),url('https://images.unsplash.com/photo-1583422409516-2895a77efded?q=80&w=1800&auto=format&fit=crop')] bg-cover bg-center"
      />
      <div className="container flex min-h-[68vh] flex-col justify-end pb-14 pt-24 text-white md:pb-20">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/14 px-3 py-1 text-sm backdrop-blur">
            <MapPinned className="h-4 w-4" />
            {count} documented profiles
          </div>
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">Bangladesh July Movement Martyrs Interactive Map</h1>
          <p className="max-w-2xl text-base leading-7 text-white/86 md:text-lg">
            A respectful digital archive for exploring names, places, stories, and dates through an interactive map of Bangladesh.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="default" className="bg-white text-foreground hover:bg-white/90">
              <Link href="#map">
                Explore map <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="border-white/35 bg-white/10 text-white hover:bg-white/20">
              <Link href="/martyrs">View archive</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
