
import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { createClient } from "../lib/supabase/client";

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function verifyRecoveryLink() {
      try {
        const params = new URLSearchParams(window.location.search);

        const code = params.get("code");
        const tokenHash = params.get("token_hash");
        const type = params.get("type");

        // Support Supabase PKCE recovery links
        if (code) {
          const { error } =
            await supabase.auth.exchangeCodeForSession(code);

          if (error) throw error;
        }
        // Support Supabase token hash recovery links
        else if (tokenHash && type === "recovery") {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: "recovery",
          });

          if (error) throw error;
        }

        // Confirm that a valid recovery session exists
        const { data, error } = await supabase.auth.getSession();

        if (error || !data.session) {
          throw new Error(
            "This password reset link is invalid or expired. Please request a new one."
          );
        }

        if (active) {
          setVerified(true);
        }
      } catch (error) {
        if (active) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Unable to verify the reset link. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifyRecoveryLink();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session) {
        throw new Error(
          "Your reset session has expired. Please request a new reset link."
        );
      }

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");

      // Sign out after password update
      await supabase.auth.signOut();

      // Redirect to login
      window.setTimeout(() => {
        navigate({ to: "/login", replace: true });
      }, 2000);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update password. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F5F0F0] px-5 py-10">
      <section className="w-full max-w-xl rounded-[32px] border border-[#E4D9DC] bg-[#FCF9F9] p-7 shadow-sm sm:p-12">
        <h1 className="font-serif text-4xl text-[#512A36] sm:text-5xl">
          CollabConnect
        </h1>

        <p className="mt-3 text-xs font-semibold tracking-[0.28em] text-[#987D84]">
          AGENCY MANAGEMENT PORTAL
        </p>

        <div className="mt-12 flex h-20 w-20 items-center justify-center rounded-full bg-[#EFE3E6] text-[#693746]">
          <LockKeyhole size={34} />
        </div>

        <p className="mt-9 text-sm font-bold tracking-[0.2em] text-[#987D84]">
          ACCOUNT SECURITY
        </p>

        <h2 className="mt-3 font-serif text-4xl text-[#321C25]">
          Reset your password
        </h2>

        <p className="mt-4 text-base leading-7 text-[#827078]">
          Create a new password to securely access your workspace.
        </p>

        {loading ? (
          <div className="mt-10 rounded-2xl bg-[#EFE3E6] p-5 text-[#693746]">
            Verifying your reset link...
          </div>
        ) : success ? (
          <div className="mt-10 rounded-2xl bg-[#EAF4EC] p-5 text-[#28643A]">
            <CheckCircle2 className="mb-3" size={30} />
            <p className="font-semibold">
              Password updated successfully!
            </p>
            <p className="mt-2 text-sm">
              Redirecting you to the login page...
            </p>
          </div>
        ) : !verified ? (
          <div className="mt-10 rounded-2xl bg-[#F9E9E9] p-5 text-[#A33A3A]">
            <AlertCircle className="mb-3" size={28} />
            <p className="font-semibold">
              {message || "Unable to verify your reset link."}
            </p>
            <p className="mt-3 text-sm">
              Please request a fresh password reset email.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <div>
              <label className="mb-2 block font-semibold text-[#512A36]">
                New Password
              </label>

              <div className="flex items-center rounded-2xl border border-[#DED1D5] bg-white px-4">
                <LockKeyhole size={20} className="text-[#987D84]" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className="w-full bg-transparent px-4 py-5 text-[#321C25] outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#987D84]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={21} />
                  ) : (
                    <Eye size={21} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-[#512A36]">
                Confirm New Password
              </label>

              <div className="flex items-center rounded-2xl border border-[#DED1D5] bg-white px-4">
                <LockKeyhole size={20} className="text-[#987D84]" />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className="w-full bg-transparent px-4 py-5 text-[#321C25] outline-none"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="text-[#987D84]"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={21} />
                  ) : (
                    <Eye size={21} />
                  )}
                </button>
              </div>
            </div>

            {message && (
              <div className="flex gap-2 rounded-xl bg-[#F9E9E9] p-4 text-sm text-[#A33A3A]">
                <AlertCircle size={19} className="shrink-0" />
                <span>{message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#512A36] px-6 py-5 font-semibold text-white shadow-lg transition hover:bg-[#693746] disabled:opacity-60"
            >
              {saving ? "Updating Password..." : "Update Password"}

              {!saving && <ArrowRight size={21} />}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
