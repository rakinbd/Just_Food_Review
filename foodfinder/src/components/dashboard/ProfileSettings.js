import { Pencil } from "lucide-react";
import ProfileDetailsCard from "./ProfileDetailsCard";
import ChangePasswordCard from "./ChangePasswordCard";

export default function ProfileSettings({ user }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="flex items-center gap-2.5 font-serif text-3xl font-bold text-[#1c1917]">
          <Pencil size={26} className="text-orange-500" />
          {user.role === "owner" ? "Owner Profile" : "Edit Profile"}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Update your profile details to keep your account fresh.
        </p>
      </div>

      {/* Side-by-side Profile Photo + Details Card */}
      <ProfileDetailsCard user={user} />

      {/* Collapsible Change Password Card */}
      <ChangePasswordCard />
    </div>
  );
}
