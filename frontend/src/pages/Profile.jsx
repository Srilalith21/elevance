import { useEffect, useState } from "react";
import { Link } from "react-router";
import NavBar from "../components/NavBar";
import api, { getApiErrorMessage } from "../api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/user/me")
      .then(({ data }) => {
        if (active) setUser(data.user);
      })
      .catch((requestError) => {
        if (active) {
          setRequiresLogin(requestError.response?.status === 401);
          setError(
            getApiErrorMessage(requestError, "Unable to load your profile."),
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <NavBar
        userName={user?.name || "User"}
        coinPoints={user?.coinPoints || 0}
        activeTab="profile"
      />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold">My Profile</h1>
          {loading && (
            <p role="status" className="mt-4 text-sm text-slate-500">
              Loading profile...
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
              {requiresLogin && (
                <>
                  {" "}
                  <Link to="/login" className="font-semibold underline">
                    Log in
                  </Link>
                </>
              )}
            </p>
          )}
          {user && (
            <>
              <div className="mt-5 flex items-center gap-4 border-b border-slate-100 pb-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
                  {user.name?.[0]?.toUpperCase() || "U"}
                </div>
                <div>
                  <h2 className="font-semibold">{user.name}</h2>
                  <p className="text-sm text-slate-500">{user.email}</p>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-500">Age</dt>
                  <dd className="mt-1 font-medium">{user.age}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Followers</dt>
                  <dd className="mt-1 font-medium">{user.followers}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Following</dt>
                  <dd className="mt-1 font-medium">{user.following}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Coin points</dt>
                  <dd className="mt-1 font-medium">{user.coinPoints || 0}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Subscription</dt>
                  <dd className="mt-1 font-medium capitalize">
                    {user.subscription?.status === "active"
                      ? user.subscription.plan
                      : "Free"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Member since</dt>
                  <dd className="mt-1 font-medium">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "—"}
                  </dd>
                </div>
              </dl>
            </>
          )}
          <Link
            to="/subscription"
            className="mt-6 mr-4 inline-block text-sm font-medium text-blue-700 hover:underline"
          >
            View plans
          </Link>
          <Link
            to="/feed"
            className="mt-6 inline-block text-sm font-medium text-blue-700 hover:underline"
          >
            Back to feed
          </Link>
        </div>
      </main>
    </div>
  );
}
