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
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      role="region"
      aria-label="Filter products by category"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-charcoal">
        <SlidersHorizontal className="size-4 text-forest" aria-hidden="true" />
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
                  "h-9 rounded-full px-4 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-forest text-cream hover:bg-forest/90"
                    : "border-border bg-card text-charcoal hover:border-forest/30 hover:bg-forest/5 hover:text-forest"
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
