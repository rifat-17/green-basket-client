import type { Product } from "@/types/product";

export const SHOP_CATEGORIES: readonly string[] = [
  "All",
  "Vegetables",
  "Fruits",
  "Dairy & Eggs",
  "Bakery",
  "Pantry",
];

export const SHOP_PRODUCTS: Product[] = [
  {
    id: "prod-organic-kale",
    name: "Organic Curly Kale",
    category: "Vegetables",
    description:
      "Crisp, nutrient-dense organic curly kale harvested at peak freshness from local sustainable farms. Ideal for salads, sautés, and green smoothies.",
    unit: "250 g bunch",
    price: 3.49,
    discountPercentage: 15,
    isAvailable: true,
    image: "/images/hero/fresh-vegetables.jpg",
    imageAlt: "Fresh organic curly kale and crisp leafy greens",
    store: {
      name: "GreenLeaf Valley Farm",
      location: "North Market District",
    },
  },
  {
    id: "prod-heirloom-tomatoes",
    name: "Heirloom Vine Tomatoes",
    category: "Vegetables",
    description:
      "Sweet, juicy heirloom tomatoes ripened naturally on the vine for rich, balanced flavor in salads, sauces, and bruschetta.",
    unit: "500 g",
    price: 4.99,
    isAvailable: true,
    image: "/images/hero/fresh-vegetables.jpg",
    imageAlt: "Ripe heirloom tomatoes harvested on the vine",
    store: {
      name: "GreenLeaf Valley Farm",
      location: "North Market District",
    },
  },
  {
    id: "prod-baby-carrots",
    name: "Sweet Baby Carrots",
    category: "Vegetables",
    description:
      "Tender, naturally sweet organic baby carrots washed and bunched daily. Great for roasting, snacking, and wholesome soups.",
    unit: "1 kg bag",
    price: 3.99,
    discountPercentage: 10,
    isAvailable: true,
    image: "/images/hero/fresh-vegetables.jpg",
    imageAlt: "Freshly bunched organic carrots",
    store: {
      name: "Meadowbrook Organics",
      location: "Westside Growers Hub",
    },
  },
  {
    id: "prod-strawberries",
    name: "Sun-Ripened Strawberries",
    category: "Fruits",
    description:
      "Hand-picked, aromatic strawberries bursting with natural sweetness. Packed fresh each morning for peak texture and flavor.",
    unit: "400 g punnet",
    price: 5.49,
    discountPercentage: 20,
    isAvailable: true,
    image: "/images/hero/fresh-fruits.jpg",
    imageAlt: "Vibrant fresh strawberries in a wooden bowl",
    store: {
      name: "Suncrest Berry Orchards",
      location: "East Valley",
    },
  },
  {
    id: "prod-honeycrisp-apples",
    name: "Crisp Orchard Apples",
    category: "Fruits",
    description:
      "Crunchy, honey-sweet orchard apples with a refreshing finish. Perfect for lunchboxes, baking, and everyday snacking.",
    unit: "1 kg",
    price: 4.79,
    isAvailable: true,
    image: "/images/hero/fresh-fruits.jpg",
    imageAlt: "Fresh red and green orchard apples",
    store: {
      name: "Suncrest Berry Orchards",
      location: "East Valley",
    },
  },
  {
    id: "prod-valencia-oranges",
    name: "Juicy Valencia Oranges",
    category: "Fruits",
    description:
      "Sun-drenched Valencia oranges prized for their vibrant zest and sweet juice. Currently awaiting the next morning harvest.",
    unit: "1.5 kg net",
    price: 5.29,
    isAvailable: false,
    image: "/images/hero/fresh-fruits.jpg",
    imageAlt: "Bright citrus Valencia oranges",
    store: {
      name: "Citrus Grove Co-op",
      location: "Southside Market",
    },
  },
  {
    id: "prod-pasture-eggs",
    name: "Pasture-Raised Brown Eggs",
    category: "Dairy & Eggs",
    description:
      "Grade-A pasture-raised brown eggs with rich golden yolks from free-roaming hens fed a clean organic diet.",
    unit: "12 pcs carton",
    price: 5.99,
    isAvailable: true,
    image: "/images/hero/everyday-groceries.jpg",
    imageAlt: "Pasture-raised organic brown eggs in a kraft carton",
    store: {
      name: "Cloverfield Dairy & Poultry",
      location: "Westside Growers Hub",
    },
  },
  {
    id: "prod-sourdough-loaf",
    name: "Artisan Country Sourdough",
    category: "Bakery",
    description:
      "Slow-fermented 24-hour country sourdough baked with stone-ground organic flour for a crisp crust and tender open crumb.",
    unit: "750 g loaf",
    price: 6.49,
    discountPercentage: 10,
    isAvailable: true,
    image: "/images/hero/everyday-groceries.jpg",
    imageAlt: "Freshly baked artisan country sourdough bread",
    store: {
      name: "Hearth & Grain Bakery",
      location: "Central Square",
    },
  },
  {
    id: "prod-extra-virgin-olive-oil",
    name: "Cold-Pressed Olive Oil",
    category: "Pantry",
    description:
      "Single-origin first cold-pressed extra virgin olive oil with bright herbaceous notes, ideal for dressings and everyday cooking.",
    unit: "500 ml bottle",
    price: 12.99,
    isAvailable: true,
    image: "/images/hero/everyday-groceries.jpg",
    imageAlt: "Unbranded glass bottle of cold-pressed extra virgin olive oil",
    store: {
      name: "GreenBasket Pantry Goods",
      location: "Central Square",
    },
  },
];
