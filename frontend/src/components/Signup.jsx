import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router";
import api, { getApiErrorMessage } from "../api";

/**
 * Minimal, professional Signup Page component for QA platform.
 * Matches the clean slate/white aesthetic of the LoginPage component,
 * with inline validation and a configurable external link back to Login.
 */
export function QAPlatformSignup({ loginHref = "/login", onSubmit }) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    if (!fullName.trim()) {
      return "Please enter your full name.";
    }
    if (!email.trim()) {
      return "Please enter your email address.";
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      return "Please enter a valid email address.";
    }
    if (!password) {
      return "Please create a password.";
    }
    if (password.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    if (!age) {
      return "Please enter your age.";
    }
    const numericAge = Number(age);
    if (!Number.isInteger(numericAge) || numericAge < 13 || numericAge > 120) {
      return "Please enter a valid age between 13 and 120.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      if (onSubmit) {
        await onSubmit({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          age: Number(age),
        });
      } else {
        await api.post("/auth/signup", {
          userName: fullName.trim(),
          email: email.trim(),
          password,
          age: Number(age),
        });
      }
      navigate(loginHref, {
        replace: true,
        state: { message: "Your account was created. Please log in." },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to create account. Please try again."));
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
          Create your account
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
            {/* Full Name Field */}
            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Full Name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (error) setError("");
                }}
                className="block w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>

            {/* Work Email Field */}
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
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  placeholder="Minimum 8 characters"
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

            {/* Age Field */}
            <div>
              <label
                htmlFor="age"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Age
              </label>
              <input
                id="age"
                name="age"
                type="number"
                min="13"
                max="120"
                step="1"
                required
                placeholder="Enter your age"
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  if (error) setError("");
                }}
                className="block w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>

            {/* Sign Up Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2 px-4 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 border border-transparent rounded focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {isSubmitting ? "Creating account..." : "Sign up"}
              </button>
            </div>
          </form>

          {/* Login Navigation Link */}
          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Already have an account?{" "}
              <a
                href={loginHref}
                className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                Log in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return <QAPlatformSignup loginHref="/login" />;
}
