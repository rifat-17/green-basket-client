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
      className="relative isolate overflow-hidden border-t border-forest/8 bg-cream"
    >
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
        <div className="relative overflow-hidden rounded-[2rem] border border-forest/10 bg-gradient-to-br from-card via-card to-lime/15 p-6 shadow-[0_24px_60px_-40px_rgba(23,76,53,0.35)] sm:p-10 lg:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-lime/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-forest/5 blur-3xl"
          />
          <div className="relative mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/25 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:text-xs">
              <HeartHandshake
                className="size-3.5 text-forest"
                aria-hidden="true"
              />
              Our Commitment
            </span>
            <h2
              id="grocery-promise-heading"
              className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.03em] text-charcoal sm:text-4xl lg:text-[2.75rem]"
            >
              Our Grocery Promise
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Thoughtful grocery shopping focused on clarity, freshness, and
              everyday convenience.
            </p>
          </div>

          <div className="relative mt-10 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3">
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
                  className="group relative flex flex-col rounded-[1.5rem] border border-forest/10 bg-card/75 p-6 shadow-[0_1px_2px_rgba(23,76,53,0.03)] backdrop-blur-sm transition-[border-color,box-shadow,background-color] duration-300 hover:border-forest/20 hover:bg-card hover:shadow-[0_18px_40px_-26px_rgba(23,76,53,0.35)]"
                >
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/5 transition-colors duration-300 group-hover:bg-lime/35">
                    <Icon className="size-6" aria-hidden="true" />
                  </div>

                  <h3 className="mt-5 text-lg font-bold tracking-tight text-charcoal">
                    {value.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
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
