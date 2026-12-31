
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  Sparkles,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) throw error;

      setMessage(
        "If an account exists with this email, a password reset link will be sent."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send the reset link. Please try again."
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
            Account recovery
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
          Forgot your password?
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#777D70]">
          No worries. Enter the email address associated with your account
          and we'll send you a link to reset your password.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleReset} className="mt-9 space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-[#252820]"
          >
            Email address
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#92978A]"
            />

            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#E5E7DF] bg-white py-3.5 pl-11 pr-4 text-sm text-[#111111] outline-none transition placeholder:text-[#A5A99E] focus:border-[#B6D94C] focus:ring-4 focus:ring-[#D8F36A]/20"
            />
          </div>
        </div>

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
              {message}
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#D8F36A] py-3.5 text-sm font-bold text-[#171A10] transition hover:bg-[#C9E85A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Sending reset link..." : "Send reset link"}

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
