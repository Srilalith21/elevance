import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import axios from "axios";

export function LoginPage({
  forgotPasswordHref = "/forgot-password",
  signupHref = "/signup",
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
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
      const response = await axios.post(
        "/api/auth/login",
        {
          email: email.trim(),
          password,
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true, // include if server sets/reads httpOnly cookies
        },
      );

      if (response.status === 200) {
        // Handle successful login
        console.log("Login successful:", response.data);
        window.location.href = "/feed"; // redirects to feed
      } else {
        setError("Invalid email or password.");
      }
    } catch (err) {
      setError(
        err?.message || "Unable to sign in. Please check your credentials.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 text-slate-900">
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
                <a
                  href={forgotPasswordHref}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Forgot password?
                </a>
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
  return (
    <LoginPage forgotPasswordHref="/forgot-password" signupHref="/signup" />
  );
}
