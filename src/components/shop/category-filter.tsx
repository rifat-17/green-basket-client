"use client";

import { SlidersHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface CategoryFilterProps {
  categories: readonly string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="flex flex-col gap-4 border-t border-forest/10 pt-5 lg:flex-row lg:items-center lg:justify-between"
      role="region"
      aria-label="Filter products by category"
    >
      <div className="flex items-center gap-2.5 text-sm font-semibold text-charcoal">
        <span className="flex size-7 items-center justify-center rounded-full bg-lime/25 text-forest ring-1 ring-forest/5">
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        </span>
        <span>Categories</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {categories.map((category) => {
          const isActive = category === selectedCategory;
          return (
            <motion.div
              key={category}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              transition={{ duration: 0.12 }}
            >
              <Button
                type="button"
                variant={isActive ? "default" : "outline"}
                size="sm"
                aria-pressed={isActive}
                onClick={() => onSelectCategory(category)}
                className={cn(
                  "h-9 rounded-full border px-4 text-sm font-semibold shadow-xs transition-all duration-200",
                  isActive
                    ? "border-forest bg-forest text-cream shadow-forest/20 hover:bg-forest/95"
                    : "border-forest/10 bg-card text-charcoal shadow-forest/5 hover:border-forest/25 hover:bg-lime/15 hover:text-forest"
                )}
              >
                {category}
              </Button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
