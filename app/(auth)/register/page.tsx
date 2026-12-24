
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Command,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const requiresConfirmation = await register(email.trim(), password);

      if (requiresConfirmation) {
        setSuccess(
          "Account created successfully. Please check your email to confirm your account."
        );
      } else {
        router.replace("/dashboard");
      }
    } catch (err: unknown) {
      console.error("Registration error:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md text-[#111111]">
      {/* Brand */}
      <div className="mb-9">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D8F36A] text-[#151710]">
            <Command size={21} strokeWidth={2.5} />
          </span>

          <span className="text-2xl font-bold tracking-tight">
            ContentFlow<span className="text-[#536B00]">.</span>
          </span>
        </Link>

        <div className="mt-10">
          <div className="mb-4 flex w-fit items-center gap-2 rounded-full bg-[#F2F6E7] px-3 py-1.5 text-xs font-semibold text-[#536B00]">
            <Sparkles size={13} />
            Get started
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Create your account
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#777D70]">
            Start building a smarter content workflow with ContentFlow.
          </p>
        </div>
      </div>

      {/* Registration Form */}
      <form onSubmit={handleRegister} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-[#33382B]"
          >
            Email address
          </label>

          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#E8EAE3] bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-[#A5AA9D] focus:border-[#A8C64B] focus:ring-4 focus:ring-[#D8F36A]/20"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold text-[#33382B]"
          >
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl border border-[#E8EAE3] bg-white px-4 py-3.5 pr-12 text-sm outline-none transition placeholder:text-[#A5AA9D] focus:border-[#A8C64B] focus:ring-4 focus:ring-[#D8F36A]/20"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#777D70] transition hover:text-[#111111]"
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-semibold text-[#33382B]"
          >
            Confirm password
          </label>

          <input
            id="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            className="w-full rounded-xl border border-[#E8EAE3] bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-[#A5AA9D] focus:border-[#A8C64B] focus:ring-4 focus:ring-[#D8F36A]/20"
          />
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
          >
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div
            role="status"
            className="rounded-xl border border-[#D8F36A] bg-[#F5F9E9] px-4 py-3 text-sm leading-6 text-[#536B00]"
          >
            {success}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D8F36A] py-3.5 text-sm font-bold text-[#151710] transition hover:bg-[#C9E85A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}

          {!loading && <ArrowRight size={17} />}
        </button>
      </form>

      {/* Login Link */}
      <p className="mt-8 text-center text-sm text-[#777D70]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-bold text-[#536B00] transition hover:text-[#303E00]"
        >
          Sign in
        </Link>
      </p>

      <p className="mt-10 text-center text-xs text-[#A5AA9D]">
        © 2026 ContentFlow. All rights reserved.
      </p>
    </div>
  );
}
