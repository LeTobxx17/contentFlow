
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setMessage("Your password has been updated successfully.");

      await supabase.auth.signOut();

      setTimeout(() => {
        router.replace("/login");
      }, 2000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reset your password. Your reset link may have expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="w-full max-w-md"
      style={{ fontFamily: 'Aptos, "Segoe UI", sans-serif' }}
    >
      {/* Brand */}
      <Link href="/" className="inline-flex items-center">
        <span className="text-2xl font-bold tracking-tight text-[#111111]">
          Julesora<span className="align-super text-[10px] font-semibold">™</span>
          <span className="text-[#536B00]">.</span>
        </span>
      </Link>

      {/* Heading */}
      <div className="mt-12">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E8EAE3] bg-[#F8F9F6] px-3 py-1.5">
          <Sparkles size={14} className="text-[#718D19]" />
          <span className="text-xs font-medium text-[#62675B]">
            Account security
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
          Create a new password
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#777D70]">
          Choose a strong password to secure your Julesora account.
          Make sure it's at least 8 characters long.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleUpdatePassword} className="mt-9 space-y-5">
        {/* New Password */}
        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold text-[#252820]"
          >
            New password
          </label>

          <div className="relative">
            <LockKeyhole
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#92978A]"
            />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              className="w-full rounded-xl border border-[#E5E7DF] bg-white py-3.5 pl-11 pr-12 text-sm text-[#111111] outline-none transition placeholder:text-[#A5A99E] focus:border-[#B6D94C] focus:ring-4 focus:ring-[#D8F36A]/20"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#92978A] transition hover:text-[#111111]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <p className="mt-2 text-xs text-[#92978A]">
            Use at least 8 characters.
          </p>
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-semibold text-[#252820]"
          >
            Confirm password
          </label>

          <div className="relative">
            <LockKeyhole
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#92978A]"
            />

            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-xl border border-[#E5E7DF] bg-white py-3.5 pl-11 pr-12 text-sm text-[#111111] outline-none transition placeholder:text-[#A5A99E] focus:border-[#B6D94C] focus:ring-4 focus:ring-[#D8F36A]/20"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#92978A] transition hover:text-[#111111]"
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm leading-5 text-red-600">{error}</p>
          </div>
        )}

        {/* Success */}
        {message && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-[#DCE9B6] bg-[#F5F9E9] p-4"
          >
            <CheckCircle2
              size={19}
              className="mt-0.5 shrink-0 text-[#718D19]"
            />
            <p className="text-sm leading-5 text-[#536B00]">
              {message} Redirecting you to sign in...
            </p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !!message}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#D8F36A] py-3.5 text-sm font-bold text-[#171A10] transition hover:bg-[#C9E85A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Updating password..." : "Update password"}

          {!loading && (
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          )}
        </button>
      </form>

      {/* Back to login */}
      <Link
        href="/login"
        className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-[#555B4D] transition hover:text-[#111111]"
      >
        <ArrowLeft size={16} />
        Back to sign in
      </Link>

      {/* Footer */}
      <p className="mt-14 text-center text-xs text-[#999E92]">
        © 2026 Julesora. All rights reserved.
      </p>
    </div>
  );
}
