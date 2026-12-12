import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import api, { getApiErrorMessage } from "../api";

export function LoginPage({ signupHref = "/signup" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [resetStep, setResetStep] = useState("request");
  const [resetCode, setResetCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [isResetSubmitting, setIsResetSubmitting] = useState(false);
  const notice = location.state?.message || "";
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/auth/login", {
        email: email.trim(),
        password,
      });
      navigate("/feed", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to sign in. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartReset = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetMessage("");

    if (!email.trim()) {
      setResetError("Enter your account email to receive a PIN.");
      return;
    }

    setIsResetSubmitting(true);
    try {
      const response = await api.post("/auth/forgot-password", {
        email: email.trim(),
      });
      setDemoCode(response.data.otp);
      setResetStep("verify");
      setResetMessage(response.data.message);
    } catch (err) {
      setResetError(
        getApiErrorMessage(err, "Unable to generate a PIN. Please try again."),
      );
    } finally {
      setIsResetSubmitting(false);
    }
  };

  const handleVerifyResetCode = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetMessage("");
    setIsResetSubmitting(true);
    try {
      const response = await api.post("/auth/verify-reset-pin", {
        email: email.trim(),
        code: resetCode,
      });
      setResetToken(response.data.resetToken);
      setResetStep("reset");
      setResetMessage(response.data.message);
    } catch (err) {
      setResetError(getApiErrorMessage(err, "Unable to verify the PIN."));
    } finally {
      setIsResetSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError("");
    setResetMessage("");
    if (newPassword.length < 8) {
      setResetError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }

    setIsResetSubmitting(true);
    try {
      await api.post("/auth/reset-password", {
        email: email.trim(),
        resetToken,
        newPassword,
        confirmPassword,
      });
      navigate("/feed", { replace: true });
    } catch (err) {
      setResetError(
        getApiErrorMessage(err, "Unable to reset password. Please try again."),
      );
    } finally {
      setIsResetSubmitting(false);
    }
  };

  const openPasswordReset = (e) => {
    e.preventDefault();
    setResetOpen(true);
    setResetStep("request");
    setResetCode("");
    setResetToken("");
    setDemoCode("");
    setResetError("");
    setResetMessage("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 text-slate-900">
      {resetOpen && (
        <section
          aria-labelledby="password-reset-title"
          className="fixed right-4 top-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-lg border border-slate-200 bg-white p-5 shadow-xl"
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2
                id="password-reset-title"
                className="text-base font-semibold text-slate-900"
              >
                Reset your password
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {resetStep === "request" && "Generate a one-time demo PIN."}
                {resetStep === "verify" && "Enter the 4-digit PIN to continue."}
                {resetStep === "reset" && "Choose a new password for your account."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              aria-label="Close password reset"
              className="text-xl leading-none text-slate-400 hover:text-slate-600"
            >
              &times;
            </button>
          </div>

          {resetError && (
            <div
              role="alert"
              className="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {resetError}
            </div>
          )}
          {resetMessage && (
            <div
              role="status"
              className="mb-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700"
            >
              {resetMessage}
              {demoCode && (
                <span className="mt-1 block font-semibold">
                  Demo PIN: {demoCode}
                </span>
              )}
            </div>
          )}

          {resetStep === "request" && (
            <form onSubmit={handleStartReset} className="space-y-3">
              <label
                htmlFor="reset-email"
                className="block text-xs font-medium text-slate-700"
              >
                Account email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="block w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
              <button
                type="submit"
                disabled={isResetSubmitting}
                className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isResetSubmitting ? "Generating PIN..." : "Generate PIN"}
              </button>
            </form>
          )}

          {resetStep === "verify" && (
            <form onSubmit={handleVerifyResetCode} className="space-y-3">
              <label
                htmlFor="reset-pin"
                className="block text-xs font-medium text-slate-700"
              >
                4-digit PIN
              </label>
              <input
                id="reset-pin"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                autoComplete="one-time-code"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter PIN"
                className="block w-full rounded border border-slate-300 px-3 py-2 text-sm tracking-widest focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
              <button
                type="submit"
                disabled={isResetSubmitting || resetCode.length !== 4}
                className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isResetSubmitting ? "Verifying..." : "Verify PIN"}
              </button>
            </form>
          )}

          {resetStep === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="block w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>
              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Confirm new password
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>
              <button
                type="submit"
                disabled={isResetSubmitting}
                className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isResetSubmitting ? "Saving password..." : "Save password"}
              </button>
            </form>
          )}

          <p className="mt-3 text-[11px] text-slate-500">
            Demo mode displays the PIN here. Use email or SMS delivery before
            production.
          </p>
        </section>
      )}
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        {/* Minimal Brand Logo & Title */}
        <div className="flex items-center justify-center gap-2.5">
          <div
            className="w-7 h-7 rounded bg-slate-900 flex items-center justify-center text-white text-xs font-bold tracking-wider select-none"
            aria-hidden="true"
          >
            QA
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            QA platform
          </h1>
        </div>
        <p className="mt-2 text-center text-sm text-slate-500">
          Sign in to your account
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="bg-white py-7 px-6 border border-slate-200 rounded-lg shadow-xs sm:px-8">
          {notice && (
            <div
              role="status"
              className="mb-4 px-3 py-2.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded"
            >
              {notice}
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="mb-4 px-3 py-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                className="block w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={openPasswordReset}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  className="block w-full pl-3 pr-9 py-2 text-sm bg-white border border-slate-300 rounded text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2 px-4 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 border border-transparent rounded focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {isSubmitting ? "Logging in..." : "Login"}
              </button>
            </div>
          </form>

          {/* Sign Up Navigation Link */}
          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Don&apos;t have an account?{" "}
              <a
                href={signupHref}
                className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                Sign up
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return <LoginPage signupHref="/signup" />;
}
