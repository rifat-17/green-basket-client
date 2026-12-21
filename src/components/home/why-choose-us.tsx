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
      className="border-t border-border/70 bg-secondary/45"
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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-lime/35 px-3 py-1 text-xs font-semibold tracking-wide text-forest uppercase">
            <CheckCircle2 className="size-3.5 text-forest" aria-hidden="true" />
            The GreenBasket Difference
          </span>
          <h2
            id="why-choose-us-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-charcoal sm:text-3xl lg:text-4xl"
          >
            Why Choose Us
          </h2>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Built to make everyday grocery shopping simpler, fresher, and more
            reliable.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                className="flex flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition-shadow duration-200 hover:border-forest/25 hover:shadow-md hover:shadow-forest/10"
              >
                <div className="flex size-12 items-center justify-center rounded-2xl bg-lime/25 text-forest">
                  <Icon className="size-6" aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-lg font-bold tracking-tight text-charcoal">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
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
