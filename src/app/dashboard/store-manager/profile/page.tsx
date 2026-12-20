import type { Metadata } from "next";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = {
  title: "My Profile — GreenBasket",
};

export default function StoreManagerProfilePage() {
  return (
    <div className="mx-auto max-w-5xl">
      <ProfileForm />
    </div>
  );
}
