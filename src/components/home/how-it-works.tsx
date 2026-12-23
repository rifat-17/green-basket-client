"use client";

import { Search, ShoppingCart, Sparkles, Truck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const STEPS = [
  {
    number: "01",
    title: "Browse Products",
    description: "Explore fresh groceries from available stores.",
    icon: Search,
  },
  {
    number: "02",
    title: "Add to Cart",
    description: "Choose products and adjust quantities.",
    icon: ShoppingCart,
  },
  {
    number: "03",
    title: "Get Your Delivery",
    description: "Complete secure checkout and receive your order.",
    icon: Truck,
  },
] as const;

export function HowItWorks() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="relative isolate overflow-hidden border-t border-forest/8 bg-cream"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-24 -z-10 size-72 rounded-full bg-lime/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 -z-10 size-80 rounded-full bg-forest/5 blur-3xl"
      />
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: shouldReduceMotion ? 0.2 : 0.45,
          ease: "easeOut",
        }}
        className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:text-xs">
            <Sparkles className="size-3.5 text-forest" aria-hidden="true" />
            Simple Process
          </span>
          <h2
            id="how-it-works-heading"
            className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.03em] text-charcoal sm:text-4xl lg:text-[2.75rem]"
          >
            How It Works
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Fresh groceries from local neighborhood stores to your doorstep in
            three easy steps.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: shouldReduceMotion ? 0.15 : 0.35,
                  delay: shouldReduceMotion ? 0 : index * 0.08,
                  ease: "easeOut",
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-border/70 bg-gradient-to-br from-card via-card to-secondary/25 p-6 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_12px_30px_-24px_rgba(23,76,53,0.28)] transition-[border-color,box-shadow] duration-300 hover:border-forest/20 hover:shadow-[0_20px_42px_-24px_rgba(23,76,53,0.38)] sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/5 transition-colors duration-300 group-hover:bg-lime/35">
                    <Icon className="size-6" aria-hidden="true" />
                  </div>
                  <span className="text-4xl leading-none font-bold tracking-[-0.04em] text-forest/15 tabular-nums transition-colors duration-300 group-hover:text-forest/25">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold tracking-tight text-charcoal">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
