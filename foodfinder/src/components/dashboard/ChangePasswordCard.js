"use client";

import { useState } from "react";
import { Lock, ShieldCheck, X } from "lucide-react";
import SmartForm from "@/components/forms/SmartForm";

export default function ChangePasswordCard() {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
            <Lock size={20} />
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold text-[#1c1917]">Change Password</h2>
            <p className="text-xs text-stone-600">
              Keep your account secure with a new password.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={
            open
              ? "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-600 transition hover:bg-stone-50"
              : "inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          }
        >
          {open ? (
            <>
              <X size={14} /> Cancel
            </>
          ) : (
            <>
              <Lock size={14} /> Update Password
            </>
          )}
        </button>
      </div>

      {open && (
        <div className="mt-6 grid items-center gap-6 border-t border-orange-100 pt-6 md:grid-cols-[140px_1fr]">
          <div className="hidden justify-center md:flex">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-orange-50 text-orange-500">
              <ShieldCheck size={48} />
            </div>
          </div>

          <SmartForm
            url="/api/profile/password"
            method="PUT"
            resetOnSuccess
            submitLabel="Update Password"
            success="Password updated"
            fields={[
              {
                name: "currentPassword",
                type: "password",
                label: "Current password",
                required: true,
              },
              {
                name: "newPassword",
                type: "password",
                label: "New password",
                required: true,
                minLength: 1,
              },
            ]}
          />
        </div>
      )}
    </section>
  );
}
