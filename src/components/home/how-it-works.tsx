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
      className="border-t border-border/70 bg-cream"
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: shouldReduceMotion ? 0.2 : 0.45,
          ease: "easeOut",
        }}
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
            <Sparkles className="size-3.5 text-forest" aria-hidden="true" />
            Simple Process
          </span>
          <h2
            id="how-it-works-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl lg:text-4xl"
          >
            How It Works
          </h2>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Fresh groceries from local neighborhood stores to your doorstep in
            three easy steps.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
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
                className="flex flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-shadow duration-200 hover:border-forest/25 hover:shadow-md hover:shadow-forest/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest">
                    <Icon className="size-6" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-bold tracking-wider text-forest/60">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold tracking-tight text-charcoal">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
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
