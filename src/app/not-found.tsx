import type { Metadata } from "next";
import Link from "next/link";
import { Home, Leaf, ShoppingBag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page Not Found — GreenBasket",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16 sm:py-20">
      <div className="w-full max-w-2xl rounded-3xl border border-border/80 bg-card px-6 py-12 text-center shadow-sm sm:px-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
          <Leaf className="size-3.5 text-forest" aria-hidden="true" />
          GreenBasket
        </div>
        <p className="mt-6 text-7xl font-bold tracking-tight text-forest sm:text-8xl">
          404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
          This page is out of stock
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you are looking for may have moved, been removed, or never
          existed. Let us help you get back to something fresh.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
          <Link
            href="/shop"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 gap-2 rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest/90"
            )}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Shop Groceries
          </Link>
        </div>
      </div>
    </section>
  );
}
