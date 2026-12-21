"use client";

import { CheckCircle2, HeartHandshake, ShoppingBag, Sprout } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const PROMISE_VALUES = [
  {
    title: "Freshness First",
    description: "Carefully selected grocery products.",
    icon: Sprout,
  },
  {
    title: "Quality You Can Trust",
    description: "Clear product details to help customers choose.",
    icon: CheckCircle2,
  },
  {
    title: "Shopping Made Simple",
    description: "Browse products, manage your cart, and order online.",
    icon: ShoppingBag,
  },
] as const;

export function GroceryPromise() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="grocery-promise-heading"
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
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-10 lg:p-12">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
              <HeartHandshake
                className="size-3.5 text-forest"
                aria-hidden="true"
              />
              Our Commitment
            </span>
            <h2
              id="grocery-promise-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl lg:text-4xl"
            >
              Our Grocery Promise
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Thoughtful grocery shopping focused on clarity, freshness, and
              everyday convenience.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROMISE_VALUES.map((value, index) => {
              const Icon = value.icon;

              return (
                <motion.div
                  key={value.title}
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
                  className="flex flex-col rounded-2xl border border-border/80 bg-cream/60 p-6 transition-shadow duration-200 hover:border-forest/25 hover:shadow-md hover:shadow-forest/10"
                >
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest">
                    <Icon className="size-6" aria-hidden="true" />
                  </div>

                  <h3 className="mt-5 text-lg font-bold tracking-tight text-charcoal">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
