"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, KeyRound, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import SmartForm from "./SmartForm";

function OwnerOtpForm({ heading }) {
  const router = useRouter();
  const [step, setStep] = useState("email"); // "email" | "otp"
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expiresIn, setExpiresIn] = useState(0);

  useEffect(() => {
    if (expiresIn <= 0) return;
    const t = setInterval(() => setExpiresIn((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [expiresIn]);

  async function requestOtp(e) {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setStep("otp");
      setExpiresIn(data.expiresInSeconds || 300);
      toast.success("OTP sent to your email address");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");
      toast.success("Verified! Redirecting to your dashboard...");
      router.push(data.redirectTo || "/owner/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const mins = Math.floor(expiresIn / 60);
  const secs = String(expiresIn % 60).padStart(2, "0");

  return (
    <div className="space-y-4">
      {heading && <p className="text-sm text-stone-600">{heading}</p>}
      {error && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {step === "email" ? (
        <form onSubmit={requestOtp} className="space-y-4">
          <div>
            <label htmlFor="owner-email" className="mb-1 block text-sm font-medium">
              Business Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute top-3 left-3 text-stone-400" />
              <input
                id="owner-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@restaurant.com"
                autoComplete="email"
                className="w-full rounded-lg border border-stone-300 py-2 pr-3 pl-9 text-sm"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? "Sending OTP..." : "Send Verification OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="space-y-4">
          <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-700">
            We sent a 6-digit code to <strong>{email}</strong>.
            {expiresIn > 0 ? (
              <span className="ml-1 text-stone-500">Expires in {mins}:{secs}</span>
            ) : (
              <span className="ml-1 text-red-600">Code expired. Please resend.</span>
            )}
          </div>

          <div>
            <label htmlFor="owner-otp" className="mb-1 block text-sm font-medium">
              Enter 6-Digit OTP
            </label>
            <div className="relative">
              <KeyRound size={16} className="absolute top-3 left-3 text-stone-400" />
              <input
                id="owner-otp"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="w-full rounded-lg border border-stone-300 py-2 pr-3 pl-9 text-center font-mono text-lg tracking-[0.4em]"
              />
            </div>
          </div>

          <button type="submit" disabled={loading || code.length !== 6} className="btn-primary w-full justify-center">
            {loading ? "Verifying..." : "Verify & Continue"}
          </button>

          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => { setStep("email"); setCode(""); setError(""); }}
              className="text-stone-600 hover:text-ink"
            >
              Change email
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => requestOtp()}
              className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
            >
              <RefreshCw size={14} /> Resend OTP
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function AuthForm({ mode, initialRole = "reviewer", ownerOnly = false, heading, styledCard = false }) {
  const [role, setRole] = useState(ownerOnly ? "owner" : initialRole);
  const register = mode === "register";

  const reviewerFields = register
    ? [
        { name: "username", label: "Username", required: true, autoComplete: "username" },
        { name: "password", label: "Password", type: "password", required: true, minLength: 1, autoComplete: "new-password" },
      ]
    : [
        { name: "identifier", label: "Username or Email", type: "text", required: true, autoComplete: "username" },
        { name: "password", label: "Password", type: "password", required: true, minLength: 1, autoComplete: "current-password" },
      ];

  return (
    <div
      className={
        styledCard
          ? "relative w-full max-w-md rounded-3xl border border-orange-100 bg-[#fff7ee] p-7 text-[#1c1917] shadow-2xl sm:p-8"
          : "card mx-auto my-12 max-w-md p-6"
      }
    >
      <div className={styledCard ? "text-center" : ""}>
        <h1 className={styledCard ? "font-serif text-3xl font-bold text-[#1c1917]" : "text-2xl"}>
          {ownerOnly ? "Add Your Own Restaurant" : register ? "Create your account" : "Login"}
        </h1>
        {styledCard && (
          <p className="mt-1 mb-5 text-sm text-stone-600">
            Welcome back! Please login to continue.
          </p>
        )}
      </div>

      {role === "owner" ? (
        <OwnerOtpForm heading={heading || "Enter your email to receive a one-time password. New owners will have an account created automatically."} />
      ) : (
        <>
          <SmartForm
            key={role}
            fields={[...reviewerFields, { name: "role", type: "hidden" }]}
            initial={{ role }}
            url={`/api/auth/${mode}`}
            submitLabel={register ? "Create account" : "Log In"}
            success={register ? "Account created" : "Logged in"}
          />
          {styledCard && (
            <div className="my-4 flex items-center gap-3 text-xs text-stone-400">
              <div className="h-px flex-1 bg-stone-200" />
              <span>OR</span>
              <div className="h-px flex-1 bg-stone-200" />
            </div>
          )}
          <p className={`text-sm text-stone-600 ${styledCard ? "text-center" : "mt-4"}`}>
            {register ? "Already registered? " : "New here? "}
            <Link className="font-semibold text-orange-600 hover:underline" href={register ? "/login" : "/register"}>
              {register ? "Log in" : "Create an account"}
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
