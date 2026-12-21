import type { Metadata } from "next";
import { AdminProfileForm } from "./profile-form";

export const metadata: Metadata = {
  title: "My Profile — GreenBasket",
};

export default function AdminProfilePage() {
  return (
    <div className="mx-auto max-w-5xl">
      <AdminProfileForm />
    </div>
  );
}
