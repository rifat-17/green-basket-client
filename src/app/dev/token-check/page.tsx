import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TokenCheck } from "./token-check";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "JWT Token Check — GreenBasket",
  robots: { index: false, follow: false },
};

export default function DevTokenCheckPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <TokenCheck />;
}
