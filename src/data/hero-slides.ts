export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "fresh-vegetables",
    badge: "Farm-to-Door Produce",
    title: "Fresh Vegetables",
    description:
      "Fresh, healthy vegetables delivered straight to your doorstep.",
    image: "/images/hero/fresh-vegetables.jpg",
    imageAlt:
      "Woven basket filled with crisp organic leafy greens, heirloom tomatoes, carrots, bell peppers, broccoli, and avocados",
    ctaLabel: "Shop Now",
    ctaHref: "/shop",
  },
  {
    id: "fresh-fruits",
    badge: "Seasonal Orchard Picks",
    title: "Fresh Fruits",
    description:
      "Enjoy nature's goodness with fresh and delicious fruits.",
    image: "/images/hero/fresh-fruits.jpg",
    imageAlt:
      "Wooden bowl brimming with vibrant strawberries, blueberries, apples, oranges, kiwi, and fresh grapes",
    ctaLabel: "Shop Now",
    ctaHref: "/shop",
  },
  {
    id: "everyday-groceries",
    badge: "Daily Kitchen Essentials",
    title: "Everyday Groceries",
    description:
      "Everything you need for your kitchen, all in one place.",
    image: "/images/hero/everyday-groceries.jpg",
    imageAlt:
      "Canvas grocery tote with artisan sourdough bread, olive oil, organic eggs, fresh herbs, honey, and rolled oats",
    ctaLabel: "Shop Now",
    ctaHref: "/shop",
  },
];
