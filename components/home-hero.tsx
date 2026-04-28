"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Film, MapPinned } from "lucide-react";
import { Button } from "@/components/ui/button";

const heroImageUrl =
  "https://res.cloudinary.com/dkgc1agoa/image/upload/v1777384814/Palestine-Flag-held-high-in-July-Movement_xpoga6.jpg";

export function HomeHero({ count }: { count: number }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 56]);

  return (
    <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden border-b bg-foreground text-white">
      <motion.div style={{ y }} className="absolute inset-0 -z-0 scale-105">
        <Image
          src={heroImageUrl}
          alt="Bangladesh July movement protesters waving the national flag"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,18,14,0.86),rgba(5,18,14,0.54)_46%,rgba(5,18,14,0.2)),linear-gradient(0deg,rgba(5,18,14,0.78),transparent_45%)]" />
      <div className="container relative flex min-h-[calc(100vh-4rem)] flex-col justify-end pb-12 pt-28 md:pb-16">
        <div className="max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/14 px-3 py-1 text-sm backdrop-blur">
            <MapPinned className="h-4 w-4" />
            {count} documented profiles
          </div>
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">Bangladesh July Movement Martyrs Interactive Map</h1>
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
            <Button asChild variant="outline" className="border-white/35 bg-white/10 text-white hover:bg-white/20">
              <Link href="#documentary">
                <Film className="h-4 w-4" />
                Watch documentary
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
