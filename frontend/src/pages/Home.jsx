import { Link } from "react-router";

export default function HomePage({
  loginHref = "/login",
  signupHref = "/signup",
  feedHref = "/feed",
}) {
  const features = [
    {
      title: "Community Feed",
      description:
        "Share test updates, code snippets, and project milestones. Follow peers, bookmark useful posts, and see what is trending.",
    },
    {
      title: "Questions & Answers",
      description:
        "Ask technical QA questions, get clear answers from experienced engineers, and mark accepted solutions.",
    },
    {
      title: "Reputation & Privileges",
      description:
        "Earn points when your answers help others and unlock community moderation tools as your reputation grows.",
    },
    {
      title: "Plans & Security",
      description:
        "Start free or upgrade for higher daily limits and badges, protected by device session tracking and multi-language OTP checks.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* 1. Minimal Navbar: QA platform + Login & Signup */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded bg-slate-900 text-white flex items-center justify-center font-bold text-xs tracking-tight">
              QA
            </div>
            <span className="font-semibold text-base tracking-tight text-slate-900">
              QA platform
            </span>
          </Link>

          {/* Auth Buttons */}
          <div className="flex items-center gap-3">
            <Link
              to={loginHref}
              className="px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
            >
              Log in
            </Link>
            <Link
              to={signupHref}
              className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <main>
        <section className="max-w-3xl mx-auto px-4 pt-20 pb-16 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            Where QA engineers ask questions, share setups, and grow together.
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            A straightforward space for testers and developers to troubleshoot
            automation pipelines, post project updates, and build verified
            reputation.
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <Link
              to={signupHref}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              Create an account
            </Link>
            <Link
              to={feedHref}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-100 rounded-md transition-colors"
            >
              Browse feed
            </Link>
          </div>
        </section>

        {/* 3. Minimal Features Section */}
        <section className="max-w-5xl mx-auto px-4 pb-20">
          <div className="border-t border-slate-200 pt-12">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-6">
              What you can do here
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {features.map((item) => (
                <div
                  key={item.title}
                  className="bg-white p-5 rounded-lg border border-slate-200"
                >
                  <h3 className="text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
