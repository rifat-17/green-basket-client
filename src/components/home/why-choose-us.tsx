"use client";

import {
  BadgeDollarSign,
  CheckCircle2,
  Leaf,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const BENEFITS = [
  {
    title: "Fresh & Quality Products",
    description:
      "Carefully sourced produce and everyday groceries from local stores.",
    icon: Leaf,
  },
  {
    title: "Affordable Prices",
    description:
      "Fair everyday pricing with regular store discounts and special offers.",
    icon: BadgeDollarSign,
  },
  {
    title: "Fast Home Delivery",
    description:
      "Convenient doorstep delivery so your kitchen stays stocked with ease.",
    icon: Truck,
  },
  {
    title: "Secure Payment System",
    description:
      "Safe and reliable online checkout to complete your order with confidence.",
    icon: ShieldCheck,
  },
] as const;

export function WhyChooseUs() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="why-choose-us-heading"
      className="relative isolate overflow-hidden border-t border-forest/8 bg-secondary/45"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 -z-10 size-80 rounded-full bg-lime/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 -z-10 size-72 rounded-full bg-forest/5 blur-3xl"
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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/35 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-forest uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:text-xs">
            <CheckCircle2 className="size-3.5 text-forest" aria-hidden="true" />
            The GreenBasket Difference
          </span>
          <h2
            id="why-choose-us-heading"
            className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.03em] text-charcoal sm:text-4xl lg:text-[2.75rem]"
          >
            Why Choose Us
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Built to make everyday grocery shopping simpler, fresher, and more
            reliable.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.title}
                initial={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: shouldReduceMotion ? 0.15 : 0.35,
                  delay: shouldReduceMotion ? 0 : index * 0.06,
                  ease: "easeOut",
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-border/70 bg-card p-6 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_12px_30px_-24px_rgba(23,76,53,0.28)] transition-[border-color,box-shadow] duration-300 hover:border-forest/20 hover:shadow-[0_20px_42px_-24px_rgba(23,76,53,0.38)] lg:p-7"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-lime via-forest/60 to-forest transition-transform duration-300 group-hover:scale-x-100"
                />
                <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest ring-1 ring-forest/5 transition-colors duration-300 group-hover:bg-lime/35">
                  <Icon className="size-6" aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-lg leading-snug font-bold tracking-tight text-charcoal lg:min-h-13">
                  {benefit.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
