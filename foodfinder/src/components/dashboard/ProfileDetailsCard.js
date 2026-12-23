"use client";

import { useRef, useState } from "react";
import { Camera, Save, User, X } from "lucide-react";
import { toast } from "sonner";
import { useAction } from "@/hooks/useAction";
import { apiRequest } from "@/utils/client";

const MAX_BIO = 300;

export default function ProfileDetailsCard({ user }) {
  const fileRef = useRef(null);
  const { run, pending } = useAction();

  const [avatar, setAvatar] = useState(user.avatar || "");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState(user.name || "");
  const [bio, setBio] = useState(user.bio || "");
  const [businessName, setBusinessName] = useState(user.business?.name || "");
  const [businessPhone, setBusinessPhone] = useState(user.business?.phone || "");
  const [businessAddress, setBusinessAddress] = useState(user.business?.address || "");

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { url } = await apiRequest("/api/uploads", "POST", form);
      setAvatar(url);
      setFileName(file.name);
      toast.success("Photo uploaded");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await run("/api/profile", {
      method: "PUT",
      body: {
        avatar,
        name: name.trim(),
        bio,
        businessName,
        businessPhone,
        businessAddress,
      },
      success: "Profile updated",
    });
  }

  return (
    <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
      <form
        onSubmit={handleSubmit}
        className="grid gap-8 md:grid-cols-[220px_1fr] md:items-start"
      >
        {/* Left Column: Profile Photo */}
        <div className="flex flex-col items-center text-center md:border-r md:border-stone-200 md:pr-8">
          <div className="mb-4 flex w-full items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm">
              <Camera size={18} />
            </div>
            <h2 className="font-serif text-lg font-bold text-[#1c1917]">Profile Photo</h2>
          </div>

          <div className="relative h-32 w-32">
            {avatar ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={avatar}
                  alt={name || "Profile photo"}
                  className="h-32 w-32 rounded-full border-4 border-orange-100 object-cover shadow-sm"
                />
                <button
                  type="button"
                  aria-label="Remove profile photo"
                  onClick={() => {
                    setAvatar("");
                    setFileName("");
                  }}
                  className="absolute top-1 right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1c1917] text-white shadow hover:bg-red-600"
                >
                  <X size={14} />
                </button>
              </>
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-full bg-[#e8dccd] text-[#1c1917]">
                <User size={72} fill="currentColor" strokeWidth={1.2} />
              </div>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="mt-4 cursor-pointer rounded-full border-2 border-orange-400 bg-white px-6 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-50 disabled:opacity-60"
          >
            {uploading ? "Uploading…" : "Choose File"}
          </button>

          <p className="mt-2 max-w-[180px] truncate text-xs text-stone-500">
            {fileName || (avatar ? "Current photo" : "No file chosen")}
          </p>
        </div>

        {/* Right Column: Name & About you */}
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#1c1917]">Name</span>
            <input
              type="text"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-[#1c1917] outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#1c1917]">About you</span>
            <textarea
              rows={3}
              maxLength={MAX_BIO}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Food Lover | Exploring the best food in Jessore!"
              className="w-full resize-y rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-[#1c1917] outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
            <span className="mt-1 block text-right text-xs text-stone-500">
              {bio.length}/{MAX_BIO}
            </span>
          </label>

          {user.role === "owner" && (
            <div className="grid gap-4 pt-1 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-bold text-[#1c1917]">
                  Business name
                </span>
                <input
                  type="text"
                  maxLength={80}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-[#1c1917] outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-bold text-[#1c1917]">
                  Business phone
                </span>
                <input
                  type="text"
                  maxLength={30}
                  value={businessPhone}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-[#1c1917] outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-bold text-[#1c1917]">
                  Business address
                </span>
                <input
                  type="text"
                  maxLength={200}
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-[#1c1917] outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </label>
            </div>
          )}

          <div className="pt-1">
            <button
              type="submit"
              disabled={pending || uploading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-500 disabled:opacity-60"
            >
              <Save size={16} />
              {pending ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
