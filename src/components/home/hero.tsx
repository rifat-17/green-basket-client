"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HERO_SLIDES, type HeroSlide } from "@/data/hero-slides";
import { cn } from "@/lib/utils";

export interface HeroProps {
  slides?: HeroSlide[];
  autoplayIntervalMs?: number;
}

const DEFAULT_AUTOPLAY_MS = 6000;

export function Hero({
  slides = HERO_SLIDES,
  autoplayIntervalMs = DEFAULT_AUTOPLAY_MS,
}: HeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = slides.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;
  const currentSlide = slides[safeIndex];

  const goToNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = useCallback(
    (index: number) => {
      if (index === safeIndex || totalSlides <= 1) return;
      setDirection(index > safeIndex ? 1 : -1);
      setActiveIndex(index);
    },
    [safeIndex, totalSlides]
  );

  useEffect(() => {
    if (totalSlides <= 1 || isPaused || shouldReduceMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, autoplayIntervalMs);

    return () => window.clearInterval(timer);
  }, [autoplayIntervalMs, isPaused, shouldReduceMotion, totalSlides]);

  if (!currentSlide) {
    return null;
  }

  const slideMotion = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        initial: { opacity: 0, x: direction * 24 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: direction * -24 },
      };

  const imageMotion = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        initial: { opacity: 0, scale: 0.97 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.98 },
      };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured grocery promotions"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      className="relative overflow-hidden bg-cream"
    >
      {/* Subtle organic background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 size-96 rounded-full bg-lime/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-forest/8 blur-3xl"
      />

      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: shouldReduceMotion ? 0.2 : 0.5, ease: "easeOut" }}
        className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8 lg:py-20"
      >
        <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Editorial copy & controls */}
          <div className="order-2 flex min-w-0 flex-col items-start lg:order-1 lg:col-span-6">
            <div className="min-h-[13.5rem] w-full overflow-hidden sm:min-h-[16rem] lg:min-h-[19.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentSlide.id}
                  initial={slideMotion.initial}
                  animate={slideMotion.animate}
                  exit={slideMotion.exit}
                  transition={{
                    duration: shouldReduceMotion ? 0.15 : 0.38,
                    ease: "easeOut",
                  }}
                  className="flex flex-col items-start"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3 py-1 text-[11px] font-semibold tracking-wide text-forest uppercase sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs">
                    <Sparkles className="size-3.5 shrink-0 text-forest" aria-hidden="true" />
                    {currentSlide.badge}
                  </span>

                  <h1 className="mt-3.5 text-3xl font-bold tracking-tight text-charcoal sm:mt-5 sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                    {currentSlide.title}
                  </h1>

                  <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg lg:text-xl">
                    {currentSlide.description}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-4 sm:mt-8">
                    <motion.div
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Link
                        href={currentSlide.ctaHref}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-md shadow-forest/20 transition-colors duration-200 hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-12 sm:gap-2.5 sm:px-7 sm:text-base"
                      >
                        {currentSlide.ctaLabel}
                        <ArrowRight className="size-4 sm:size-4.5" aria-hidden="true" />
                      </Link>
                    </motion.div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Slider controls & pagination */}
            {totalSlides > 1 && (
              <div className="mt-6 flex w-full items-center justify-between border-t border-border/80 pt-4 sm:mt-10 sm:pt-6">
                <div
                  className="flex items-center gap-2.5"
                  role="tablist"
                  aria-label="Choose a hero slide"
                >
                  {slides.map((slide, index) => {
                    const isActive = index === safeIndex;
                    return (
                      <motion.button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Go to slide ${index + 1}: ${slide.title}`}
                        onClick={() => goToSlide(index)}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                        className={cn(
                          "h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          isActive
                            ? "w-8 bg-forest"
                            : "w-2.5 bg-forest/25 hover:bg-forest/45"
                        )}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    onClick={goToPrev}
                    aria-label="Previous slide"
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-charcoal shadow-xs transition-colors duration-200 hover:border-forest/30 hover:bg-forest hover:text-cream focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:size-11"
                  >
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={goToNext}
                    aria-label="Next slide"
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-charcoal shadow-xs transition-colors duration-200 hover:border-forest/30 hover:bg-forest hover:text-cream focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:size-11"
                  >
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </motion.button>
                </div>
              </div>
            )}
          </div>

          {/* Right column: Framed editorial photography */}
          <div className="order-1 min-w-0 lg:order-2 lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xl shadow-forest/10 sm:rounded-3xl lg:aspect-[5/4]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentSlide.id}
                  initial={imageMotion.initial}
                  animate={imageMotion.animate}
                  exit={imageMotion.exit}
                  transition={{
                    duration: shouldReduceMotion ? 0.15 : 0.45,
                    ease: "easeOut",
                  }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={currentSlide.image}
                    alt={currentSlide.imageAlt}
                    fill
                    priority={safeIndex === 0}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/20 via-transparent to-transparent"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Slide counter pill */}
              <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-cream/90 px-3 py-1 text-[11px] font-semibold text-forest shadow-sm backdrop-blur-sm sm:bottom-4 sm:left-4 sm:px-3.5 sm:py-1.5 sm:text-xs">
                0{safeIndex + 1} / 0{totalSlides}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
