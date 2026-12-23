import { redirect } from "next/navigation";
import AuthForm from "@/components/forms/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Add Your Own Restaurant" };

export default async function AddRestaurantPage() {
  const user = await getCurrentUser();
  if (user?.role === "owner") redirect("/owner/dashboard");

  return (
    <div className="px-4 py-6">
      <AuthForm
        mode="login"
        initialRole="owner"
        ownerOnly
        heading="Verify your email with a one-time password (OTP) to create or access your Restaurant Owner Dashboard and list your restaurant."
      />
    </div>
  );
}
