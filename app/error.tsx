"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="container grid min-h-[60vh] place-items-center py-10 text-center">
      <div className="max-w-md space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
        <p className="text-muted-foreground">The archive could not be loaded. Check the database connection and try again.</p>
        <Button onClick={reset}>Retry</Button>
      </div>
    </main>
  );
}
