"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, KeyRound, Phone, RefreshCw, ShieldCheck, Store } from "lucide-react";
import { toast } from "sonner";
import ImageInput from "@/components/forms/ImageInput";

const COUNTRY_CODES = ["+880", "+91", "+1", "+44", "+971"];

export default function AddRestaurantWizard({ user, categories = [] }) {
  const [step, setStep] = useState(1); // 1: Phone OTP, 2: Form, 3: Preview, 4: Done
  const [countryCode, setCountryCode] = useState("+880");
  const [rawPhone, setRawPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState("");

  const [form, setForm] = useState({
    ownerFullName: user?.name || "",
    name: "",
    description: "",
    placement: "in_city",
    restaurantType: "",
    nearbyUniversity: "",
    address: "",
    city: "Jessore",
    area: "",
    latitude: 23.1667,
    longitude: 89.2167,
    altPhone: "",
    email: user?.email || "",
    openingTime: "10:00",
    closingTime: "22:00",
    priceRange: 2,
    coverImage: "",
    gallery: [],
    documents: [],
    categories: categories[0]?._id ? [categories[0]._id] : [],
    popularDishes: "",
    facilitiesText: "Seating, Takeaway",
    diningOptionsText: "Dine-in, Takeaway",
    facebook: "",
    instagram: "",
    otherSocial: "",
    additionalInfo: "",
  });

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const fullPhone = `${countryCode}${rawPhone.replace(/^0+/, "").replace(/\D/g, "")}`;

  async function sendOtp(e) {
    if (e) e.preventDefault();
    if (rawPhone.replace(/\D/g, "").length < 7) {
      return toast.error("Enter a valid phone number");
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/phone-otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setOtpSent(true);
      setCountdown(data.expiresInSeconds || 300);
      if (data.devCode) setDevCode(data.devCode);
      toast.success(`OTP sent to ${fullPhone}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/auth/phone-otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, code: otpCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");
      setVerifiedPhone(data.phone || fullPhone);
      setStep(2);
      toast.success("Phone number verified!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleFinalSubmit() {
    setBusy(true);
    try {
      const payload = {
        ownerFullName: form.ownerFullName,
        name: form.name,
        description: form.description,
        placement: form.placement,
        restaurantType: form.restaurantType,
        nearbyUniversity: form.nearbyUniversity,
        address: form.address,
        city: form.city,
        area: form.area || form.city,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        phone: verifiedPhone,
        altPhone: form.altPhone,
        email: form.email,
        openingTime: form.openingTime,
        closingTime: form.closingTime,
        priceRange: Number(form.priceRange),
        coverImage: form.coverImage,
        gallery: form.gallery,
        documents: form.documents,
        categories: form.categories,
        popularDishes: form.popularDishes,
        facilities: form.facilitiesText.split(",").map((s) => s.trim()).filter(Boolean),
        diningOptions: form.diningOptionsText.split(",").map((s) => s.trim()).filter(Boolean),
        socialLinks: { facebook: form.facebook, instagram: form.instagram, other: form.otherSocial },
        additionalInfo: form.additionalInfo,
      };
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setStep(4);
      toast.success("Restaurant submitted for review!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  const mins = Math.floor(countdown / 60);
  const secs = String(countdown % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 font-serif text-3xl font-bold text-[#1c1917]">
          <Store size={28} className="text-orange-500" /> Add Your Own Restaurant
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Verify your phone number and submit your restaurant details for Admin review.
        </p>
      </div>

      {/* Stepper */}
      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {["1. Phone Verification", "2. Restaurant Details", "3. Preview & Submit"].map((label, i) => (
          <span
            key={label}
            className={`rounded-full px-4 py-1.5 ${
              step === i + 1
                ? "bg-orange-500 text-white"
                : step > i + 1
                  ? "bg-green-100 text-green-800"
                  : "bg-white text-stone-500 border border-orange-100"
            }`}
          >
            {label}
          </span>
        ))}
      </div>

      {/* STEP 1: Phone OTP Verification */}
      {step === 1 && (
        <section className="max-w-lg rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <Phone size={20} />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#1c1917]">Verify Your Phone Number</h2>
              <p className="text-xs text-stone-500">We&apos;ll send a 6-digit OTP via SMS.</p>
            </div>
          </div>

          {!otpSent ? (
            <form onSubmit={sendOtp} className="space-y-4">
              <div className="flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm font-semibold"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="tel"
                  required
                  value={rawPhone}
                  onChange={(e) => setRawPhone(e.target.value)}
                  placeholder="1712345678"
                  className="flex-1 rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-orange-400"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full cursor-pointer rounded-full bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
              >
                {busy ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="space-y-4">
              <div className="rounded-xl border border-orange-100 bg-orange-50/70 px-3.5 py-2.5 text-xs text-stone-700">
                OTP sent to <strong>{fullPhone}</strong>.{" "}
                {countdown > 0 ? `Expires in ${mins}:${secs}` : "Expired — please resend."}
              </div>

              {devCode && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                  <strong>SMS Dev Mode OTP:</strong>{" "}
                  <code className="font-mono text-sm font-bold tracking-widest">{devCode}</code>
                </div>
              )}

              <div className="relative">
                <KeyRound size={16} className="absolute top-3 left-3 text-stone-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full rounded-xl border border-stone-200 py-2.5 pr-4 pl-9 text-center font-mono text-lg tracking-[0.35em] outline-none focus:border-orange-400"
                />
              </div>

              <button
                type="submit"
                disabled={busy || otpCode.length !== 6}
                className="w-full cursor-pointer rounded-full bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
              >
                {busy ? "Verifying..." : "Verify & Continue"}
              </button>

              <div className="flex justify-between text-xs">
                <button type="button" onClick={() => { setOtpSent(false); setOtpCode(""); setDevCode(""); }} className="cursor-pointer text-stone-500 hover:text-ink">
                  Change number
                </button>
                <button type="button" disabled={busy} onClick={() => sendOtp()} className="inline-flex cursor-pointer items-center gap-1 font-semibold text-orange-600 hover:underline">
                  <RefreshCw size={12} /> Resend OTP
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* STEP 2: Full Restaurant Information Form */}
      {step === 2 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setStep(3);
          }}
          className="space-y-6 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex items-center gap-2 rounded-xl bg-green-50 px-3.5 py-2 text-xs font-semibold text-green-800">
            <ShieldCheck size={16} /> Verified phone: {verifiedPhone}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label">
              Owner&apos;s Full Name
              <input className="field" required value={form.ownerFullName} onChange={(e) => setForm({ ...form, ownerFullName: e.target.value })} />
            </label>
            <label className="label">
              Restaurant Name
              <input className="field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="label">
              Category
              <select className="field" value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
                <option value="near_university">Near University</option>
                <option value="in_city">In City</option>
              </select>
            </label>
            <label className="label">
              Nearby University (if applicable)
              <input className="field" placeholder="e.g. JUST" value={form.nearbyUniversity} onChange={(e) => setForm({ ...form, nearbyUniversity: e.target.value })} />
            </label>
            <label className="label sm:col-span-2">
              Restaurant Description
              <textarea className="field" rows={3} required minLength={10} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
            <label className="label sm:col-span-2">
              Full Address
              <input className="field" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </label>
            <label className="label">
              City
              <input className="field" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </label>
            <label className="label">
              Area
              <input className="field" required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            </label>
            <label className="label">
              Email Address
              <input className="field" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="label">
              Alternative Phone (optional)
              <input className="field" value={form.altPhone} onChange={(e) => setForm({ ...form, altPhone: e.target.value })} />
            </label>
            <label className="label">
              Opening Time
              <input className="field" type="time" value={form.openingTime} onChange={(e) => setForm({ ...form, openingTime: e.target.value })} />
            </label>
            <label className="label">
              Closing Time
              <input className="field" type="time" value={form.closingTime} onChange={(e) => setForm({ ...form, closingTime: e.target.value })} />
            </label>
            <label className="label">
              Price Range
              <select className="field" value={form.priceRange} onChange={(e) => setForm({ ...form, priceRange: Number(e.target.value) })}>
                <option value={1}>Budget (৳)</option>
                <option value={2}>Moderate (৳৳)</option>
                <option value={3}>Premium (৳৳৳)</option>
              </select>
            </label>
            <label className="label">
              Popular Dishes
              <input className="field" placeholder="Kacchi, Biryani, Cold Coffee" value={form.popularDishes} onChange={(e) => setForm({ ...form, popularDishes: e.target.value })} />
            </label>
            <label className="label">
              Facilities (comma separated)
              <input className="field" value={form.facilitiesText} onChange={(e) => setForm({ ...form, facilitiesText: e.target.value })} />
            </label>
            <label className="label">
              Dining Options (comma separated)
              <input className="field" value={form.diningOptionsText} onChange={(e) => setForm({ ...form, diningOptionsText: e.target.value })} />
            </label>
            <label className="label">
              Facebook Page (optional)
              <input className="field" placeholder="https://facebook.com/..." value={form.facebook} onChange={(e) => setForm({ ...form, facebook: e.target.value })} />
            </label>
            <label className="label">
              Instagram Profile (optional)
              <input className="field" placeholder="https://instagram.com/..." value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
            </label>
            <div className="sm:col-span-2">
              <ImageInput label="Cover Image" value={form.coverImage} onChange={(v) => setForm({ ...form, coverImage: v })} />
            </div>
            <div className="sm:col-span-2">
              <ImageInput label="Gallery Photos (up to 6)" multiple max={6} value={form.gallery} onChange={(v) => setForm({ ...form, gallery: v })} />
            </div>
            <label className="label sm:col-span-2">
              Additional Information
              <textarea className="field" rows={2} value={form.additionalInfo} onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })} />
            </label>
          </div>

          <button type="submit" className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-500">
            <Eye size={16} /> Preview &amp; Continue
          </button>
        </form>
      )}

      {/* STEP 3: Preview & Submit */}
      {step === 3 && (
        <section className="space-y-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#1c1917]">Review Your Submission</h2>
          {form.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.coverImage} alt={form.name} className="h-52 w-full rounded-2xl object-cover" />
          )}
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <p><strong>Restaurant:</strong> {form.name}</p>
            <p><strong>Category:</strong> {form.placement === "near_university" ? "Near University" : "In City"}</p>
            <p><strong>Owner:</strong> {form.ownerFullName}</p>
            <p><strong>Verified Phone:</strong> {verifiedPhone}</p>
            <p><strong>Email:</strong> {form.email}</p>
            <p><strong>Hours:</strong> {form.openingTime} – {form.closingTime}</p>
            <p className="sm:col-span-2"><strong>Address:</strong> {form.address}, {form.area}, {form.city}</p>
            <p className="sm:col-span-2"><strong>Description:</strong> {form.description}</p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={() => setStep(2)} className="cursor-pointer rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50">
              Edit Information
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleFinalSubmit}
              className="cursor-pointer rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
            >
              {busy ? "Submitting..." : "Submit Restaurant"}
            </button>
          </div>
        </section>
      )}

      {/* STEP 4: Success */}
      {step === 4 && (
        <section className="rounded-3xl border border-green-200 bg-white p-10 text-center shadow-sm">
          <CheckCircle2 size={48} className="mx-auto text-green-600" />
          <h2 className="mt-4 font-serif text-2xl font-bold text-[#1c1917]">Application Submitted!</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-stone-600">
            Your restaurant information has been submitted successfully. Our administration team will review your application and notify you about the approval status.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/reviewer/submissions" className="rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-500">
              View My Submissions
            </Link>
            <Link href="/reviewer/profile" className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50">
              Back to Overview
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
