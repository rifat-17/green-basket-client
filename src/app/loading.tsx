import { Leaf } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] items-center justify-center bg-cream px-4 py-16"
    >
      <div className="w-full max-w-md rounded-3xl border border-border/80 bg-card px-6 py-10 text-center shadow-sm sm:px-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-lime/25 text-forest">
          <Leaf
            className="size-7 animate-pulse motion-reduce:animate-none"
            aria-hidden="true"
          />
        </span>
        <p className="mt-4 text-lg font-bold text-charcoal">
          Loading fresh picks...
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Preparing your GreenBasket page.
        </p>
        <div className="mt-6 space-y-3" aria-hidden="true">
          <div className="mx-auto h-3 w-3/4 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
          <div className="mx-auto h-3 w-1/2 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
          <div className="mt-5 grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
