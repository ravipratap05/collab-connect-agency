
import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { createClient } from "../lib/supabase/client";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

const RESET_REDIRECT_URL =
  "https://collabconnect.co.in/reset-password";

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [loading, setLoading] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setMessage("Invalid email or password. Please try again.");
        setMessageType("error");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || profile?.role !== "admin") {
        await supabase.auth.signOut();

        setMessage(
          "You are not authorized to access the admin dashboard."
        );
        setMessageType("error");
        return;
      }

      await navigate({ to: "/admin", replace: true });
    } catch {
      setMessage("Something went wrong. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setMessage("");

    if (!email.trim()) {
      setMessage("Please enter your registered email address first.");
      setMessageType("error");
      return;
    }

    setForgotLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: RESET_REDIRECT_URL,
        }
      );

      if (error) {
        setMessage(error.message);
        setMessageType("error");
        return;
      }

      setMessage(
        "If an account exists for this email, a password reset link has been sent. Please check your inbox and spam folder."
      );
      setMessageType("success");
    } catch {
      setMessage(
        "Unable to send the reset email. Please try again later."
      );
      setMessageType("error");
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F3EFF0] px-4 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#D9BEC4]/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[#C78F91]/20 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#E4D9DC] bg-[#FBF9F9] shadow-2xl shadow-[#552632]/10 lg:grid-cols-2">

        {/* Left branding panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#321923] via-[#552632] to-[#783947] p-12 text-white lg:flex">
          <div className="absolute -right-24 top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-12 top-36 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10">
            <div className="font-display text-4xl font-semibold tracking-tight">
              CollabConnect
            </div>

            <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.3em] text-[#DDB9C0]">
              Agency Management Portal
            </p>
          </div>

          <div className="relative z-10 max-w-sm">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#E8C3CA]">
              <Sparkles size={23} />
            </div>

            <h1 className="font-display text-5xl font-medium leading-[1.15]">
              Everything connected.
              <br />
              Everything organized.
            </h1>

            <p className="mt-6 text-sm leading-7 text-white/65">
              A dedicated workspace to manage clients, track content,
              monitor packages and keep your agency operations running
              smoothly.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/15 pt-6">
            <ShieldCheck size={20} className="text-[#DDB9C0]" />
            <p className="text-xs text-white/65">
              Your agency workspace, all in one place.
            </p>
          </div>
        </section>

        {/* Login panel */}
        <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-14">

          <div className="mb-10 lg:hidden">
            <h1 className="font-display text-3xl font-semibold text-[#552632]">
              CollabConnect
            </h1>

            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.25em] text-[#98747D]">
              Agency Management Portal
            </p>
          </div>

          <div className="mb-9">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0E1E3] text-[#702F40]">
              <LockKeyhole size={22} />
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#98747D]">
              Welcome Back
            </p>

            <h2 className="mt-2 font-display text-4xl font-semibold text-[#321923]">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#806B72]">
              Enter your credentials to access your workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-semibold text-[#552632]"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#98747D]"
                />

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-[#DED1D5] bg-white py-3.5 pl-12 pr-4 text-sm text-[#321923] outline-none transition placeholder:text-[#B19DA3] focus:border-[#963E50] focus:ring-2 focus:ring-[#963E50]/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#552632]"
                >
                  Password
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading || forgotLoading}
                  className="text-xs font-semibold text-[#873E50] transition hover:text-[#552632] disabled:opacity-50"
                >
                  {forgotLoading ? "Sending..." : "Forgot Password?"}
                </button>
              </div>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#98747D]"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#DED1D5] bg-white py-3.5 pl-12 pr-12 text-sm text-[#321923] outline-none transition placeholder:text-[#B19DA3] focus:border-[#963E50] focus:ring-2 focus:ring-[#963E50]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#98747D] hover:text-[#552632]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Sign in */}
            <button
              type="submit"
              disabled={loading || forgotLoading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#552632] py-4 text-sm font-semibold text-white shadow-lg shadow-[#552632]/15 transition hover:bg-[#713444] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Please wait..." : "Sign In"}
              {!loading && <ArrowRight size={17} />}
            </button>

            {/* Status message */}
            {message && (
              <p
                role="status"
                aria-live="polite"
                className={`rounded-xl border p-3 text-xs leading-5 ${
                  messageType === "success"
                    ? "border-[#C9DFCE] bg-[#EDF6EF] text-[#28643A]"
                    : "border-[#E5CDD2] bg-[#F8ECEE] text-[#702F40]"
                }`}
              >
                {message}
              </p>
            )}
          </form>

          <div className="mt-8 border-t border-[#E8DFE1] pt-6">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-[#98747D]"
              />

              <p className="text-xs leading-5 text-[#98747D]">
                Access is intended for authorized CollabConnect
                administrators and clients. Please keep your
                credentials private.
              </p>
            </div>
          </div>

          <p className="mt-10 text-center text-[11px] text-[#A18D94]">
            © 2026 CollabConnect. All rights reserved.
          </p>
        </section>
      </div>
    </main>
  );
}
