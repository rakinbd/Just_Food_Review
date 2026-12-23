import Link from "next/link";
import CheckInButton from "@/components/restaurant/CheckInButton";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Verify your visit" };

export default async function CheckIn({ searchParams }) {
  const { token = "" } = await searchParams;
  const user = await getCurrentUser();
  return (
    <div className="container-page max-w-md py-16 text-center">
      <h1 className="text-2xl">Verify your visit</h1>
      <p className="my-4 text-sm text-stone-600">We compare your location with the restaurant once. Your coordinates are not saved.</p>
      {user?.role === "reviewer" ? <CheckInButton token={token} />
        : <p className="text-sm">Please <Link className="text-brand" href="/login">log in as a reviewer</Link>, then scan the code again.</p>}
    </div>
  );
}
