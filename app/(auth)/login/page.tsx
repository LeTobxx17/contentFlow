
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

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const appUser = await login(email.trim(), password);

      if (!appUser) {
        setError(
          "Your login was successful, but we couldn't load your account profile. Please try again."
        );
        return;
      }

      if (appUser.role === "Admin") {
        router.replace("/admin/dashboard");
      } else if (appUser.role === "Subscriber") {
        router.replace("/dashboard");
      } else {
        setError(
          "Your account has an unrecognised role. Please contact support."
        );
      }
    } catch (err: unknown) {
      console.error("Login error:", err);

      if (typeof err === "object" && err !== null) {
        const loginError = err as {
          message?: string;
          code?: string;
          response?: {
            status?: number;
            data?: {
              message?: string;
              title?: string;
              detail?: string;
            };
          };
        };

        const apiMessage =
          loginError.response?.data?.message ||
          loginError.response?.data?.detail ||
          loginError.response?.data?.title;

        if (loginError.response) {
          setError(
            apiMessage ||
              `Your login could not be completed because the server returned an error (${loginError.response.status || "unknown"}). Please try again.`
          );
        } else if (
          loginError.code === "invalid_credentials" ||
          loginError.message?.toLowerCase().includes("invalid login credentials")
        ) {
          setError("Incorrect email or password. Please check your details.");
        } else {
          setError(
            loginError.message ||
              "Something went wrong while signing you in. Please try again."
          );
        }
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md text-[#111111]">
      {/* Brand */}
      <div className="mb-10">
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
            Welcome back
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Sign in to your account
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#777D70]">
            Continue creating better content with ContentFlow.
          </p>
        </div>
      </div>

      {/* Login Form */}
      <form onSubmit={handleLogin} className="space-y-5">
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
            className="w-full rounded-xl border border-[#E8EAE3] bg-white px-4 py-3.5 text-sm text-[#111111] outline-none transition placeholder:text-[#A5AA9D] focus:border-[#A8C64B] focus:ring-4 focus:ring-[#D8F36A]/20"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-semibold text-[#33382B]"
            >
              Password
            </label>

            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#536B00] transition hover:text-[#303E00]"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-[#E8EAE3] bg-white px-4 py-3.5 pr-12 text-sm text-[#111111] outline-none transition placeholder:text-[#A5AA9D] focus:border-[#A8C64B] focus:ring-4 focus:ring-[#D8F36A]/20"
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

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
          >
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D8F36A] py-3.5 text-sm font-bold text-[#151710] transition hover:bg-[#C9E85A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}

          {!loading && <ArrowRight size={17} />}
        </button>
      </form>

      {/* Register Link */}
      <p className="mt-8 text-center text-sm text-[#777D70]">
        Don't have an account?{" "}
        <Link
          href="/register"
          className="font-bold text-[#536B00] transition hover:text-[#303E00]"
        >
          Create account
        </Link>
      </p>

      <p className="mt-10 text-center text-xs text-[#A5AA9D]">
        © 2026 ContentFlow. All rights reserved.
      </p>
    </div>
  );
}
