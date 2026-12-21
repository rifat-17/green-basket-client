import { CategoryHighlights } from "@/components/home/category-highlights";
import { FeaturedProducts } from "@/components/home/featured-products";
import { GroceryPromise } from "@/components/home/grocery-promise";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { SpecialOffers } from "@/components/home/special-offers";
import { WhyChooseUs } from "@/components/home/why-choose-us";

export default function Home() {
  return (
    <>
      <Hero />
      <CategoryHighlights />
      <FeaturedProducts />
      <SpecialOffers />
      <HowItWorks />
      <WhyChooseUs />
      <GroceryPromise />
    </>
  );
}
