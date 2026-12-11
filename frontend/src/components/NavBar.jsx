import { useState } from "react";
import { useNavigate } from "react-router";
import { Coins, Menu, X } from "lucide-react";
import api, { getApiErrorMessage } from "../api";

/**
 *
 * @param {Object} props
 * @param {string} [props.userName='User'] - Display name used to derive the profile initial.
 * @param {'posts'|'questions'|'profile'|'subscription'} [props.activeTab='posts'] - Currently active navigation tab.
 * @param {string} [props.homeHref='/'] - URL for the brand logo link.
 * @param {string} [props.postsHref='/feed'] - URL for the Posts navigation link.
 * @param {string} [props.questionsHref='/questions'] - URL for the Questions navigation link.
 * @param {string} [props.profileHref='/profile'] - URL for the My profile navigation link and avatar.
 * @param {string} [props.subscriptionsHref='/subscription'] - URL for the subscription plans page.
 * @param {number} [props.coinPoints=0] - Current user's coin balance.
 * @param {function(string, string): void} [props.onNavigate] - Optional client-side navigation handler `(tabId, href)`.
 * @param {function(): void} [props.onLogout] - Callback triggered when the Logout button is clicked.
 */
export function Navbar({
  userName = "User",
  activeTab = "posts",
  homeHref = "/",
  postsHref = "/feed",
  questionsHref = "/questions",
  profileHref = "/profile",
  subscriptionsHref = "/subscription",
  coinPoints = 0,
  onNavigate,
  onLogout,
}) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Extract capitalized first letter of the user's name with fallback
  const userInitial =
    typeof userName === "string" && userName.trim().length > 0
      ? userName.trim().charAt(0).toUpperCase()
      : "U";

  const navItems = [
    { id: "posts", label: "Posts", href: postsHref },
    { id: "questions", label: "Questions", href: questionsHref },
    { id: "subscription", label: "Plans", href: subscriptionsHref },
    { id: "profile", label: "My profile", href: profileHref },
  ];

  const handleLinkClick = (e, tabId, href) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(tabId, href);
    } else {
      e.preventDefault();
      navigate(href);
    }
    setMobileMenuOpen(false);
  };

  const handleLogoutClick = async () => {
    setMobileMenuOpen(false);
    setLogoutError("");
    try {
      await api.post("/auth/logout");
      await onLogout?.();
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(getApiErrorMessage(error, "Unable to log out. Please try again."));
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-14">
          {/* Left: Brand Logo (Stack Overflow-style placement) */}
          <div className="flex-shrink-0 flex items-center">
            <a
              href={homeHref}
              onClick={(e) => handleLinkClick(e, "posts", homeHref)}
              className="flex items-center gap-2.5 focus:outline-none group"
            >
              <span
                className="w-7 h-7 rounded bg-slate-900 flex items-center justify-center text-white text-xs font-bold tracking-wider select-none"
                aria-hidden="true"
              >
                QA
              </span>
              <span className="text-base font-semibold tracking-tight text-slate-900 group-hover:text-slate-700 transition-colors">
                QA platform
              </span>
            </a>
          </div>

          {/* Center: 3 Navigation Links (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center justify-center space-x-8 h-full"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.id, item.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex items-center h-full px-1 border-b-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "border-blue-600 text-slate-900"
                      : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Profile Initial Avatar & Logout Button (Desktop) */}
          <div className="hidden md:flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
              <Coins className="h-4 w-4" aria-hidden="true" />
              {coinPoints} coins
            </span>
            <a
              href={profileHref}
              onClick={(e) => handleLinkClick(e, "profile", profileHref)}
              title={userName ? `${userName} — My profile` : "My profile"}
              aria-label={userName ? `${userName} — My profile` : "My profile"}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors select-none ${
                activeTab === "profile"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200"
              }`}
            >
              {userInitial}
            </a>

            <button
              type="button"
              onClick={handleLogoutClick}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-600 transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>

          {/* Mobile Right Controls: Avatar + Menu Toggle */}
          <div className="flex items-center gap-2.5 md:hidden">
            <a
              href={profileHref}
              onClick={(e) => handleLinkClick(e, "profile", profileHref)}
              title={userName ? `${userName} — My profile` : "My profile"}
              aria-label={userName ? `${userName} — My profile` : "My profile"}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors select-none ${
                activeTab === "profile"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-slate-100 text-slate-800 border-slate-300"
              }`}
            >
              {userInitial}
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="p-2 rounded text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden w-full bg-white border-t border-slate-200 px-4 pt-2 pb-4 space-y-1">
          <nav aria-label="Mobile Navigation" className="space-y-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.id, item.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={`block px-3 py-2 rounded text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-3 px-3">
            <span className="text-xs text-slate-500 truncate max-w-[60%]">
              Signed in as{" "}
              <strong className="font-medium text-slate-700">{userName}</strong>
            </span>
            <span className="shrink-0 text-xs font-semibold text-amber-800">
              {coinPoints} coins
            </span>
            <button
              type="button"
              onClick={handleLogoutClick}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      )}
      {logoutError && (
        <p role="alert" className="px-4 py-2 text-sm text-red-700 bg-red-50">
          {logoutError}
        </p>
      )}
    </header>
  );
}

export default Navbar;
