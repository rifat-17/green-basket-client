"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, Home, RefreshCw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorPageProps {
  error: unknown;
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16">
      <div
        role="alert"
        className="w-full max-w-lg rounded-3xl border border-destructive/20 bg-card px-6 py-10 text-center shadow-sm sm:px-10"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-charcoal">
          Something went wrong
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          We could not load this page right now. Please try again or return to
          the home page.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={() => reset()}
            className="h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest/90"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Retry
          </Button>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 gap-2 rounded-full border-border px-6 font-semibold text-charcoal hover:border-forest/30 hover:bg-forest/5 hover:text-forest"
            )}
          >
            <Home className="size-4" aria-hidden="true" />
            Home
          </Link>
        </div>
      </div>
    </section>
  );
}
