import type { Metadata } from "next";
import { AiGroceryAssistant } from "@/components/customer/assistant/ai-grocery-assistant";

export const metadata: Metadata = {
  title: "AI Grocery Assistant | GreenBasket",
  description:
    "Get meal ideas, weekly grocery lists, unit conversions, and in-stock GreenBasket product recommendations.",
};

export default function CustomerAssistantPage() {
  return (
    <div className="py-2">
      <AiGroceryAssistant />
    </div>
  );
}
