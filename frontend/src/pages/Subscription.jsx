import { useEffect, useState } from "react";
import { Link } from "react-router";
import NavBar from "../components/NavBar";
import api, { getApiErrorMessage } from "../api";

const plans = [
  { id: "base", name: "Base", price: 199 },
  { id: "standard", name: "Standard", price: 399 },
  { id: "pro", name: "Pro", price: 1999 },
];

export default function Subscription() {
  const [user, setUser] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/user/me")
      .then(({ data }) => {
        if (active) setUser(data.user);
      })
      .catch((requestError) => {
        if (!active) return;
        setRequiresLogin(requestError.response?.status === 401);
        setError(getApiErrorMessage(requestError, "Unable to load your plans."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDemoPayment = async () => {
    if (!selectedPlan || processing) return;

    setError("");
    setMessage("");
    setProcessing(true);
    try {
      const { data } = await api.post("/user/subscription", {
        plan: selectedPlan.id,
      });
      setUser((current) => ({
        ...current,
        subscription: data.subscription,
      }));
      setSelectedPlan(null);
      setMessage(`${selectedPlan.name} plan is active for this demo.`);
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setError(
        getApiErrorMessage(requestError, "Unable to complete the demo checkout."),
      );
    } finally {
      setProcessing(false);
    }
  };

  const currentPlan = plans.find(
    (plan) => plan.id === user?.subscription?.plan,
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <NavBar
        userName={user?.name || "User"}
        coinPoints={user?.coinPoints || 0}
        activeTab="subscription"
      />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Choose a plan</h1>
          <p className="mt-1 text-sm text-slate-600">
            Simple monthly plans. You can change your plan later.
          </p>
        </div>

        {loading && (
          <p role="status" className="py-6 text-sm text-slate-500">
            Loading your subscription...
          </p>
        )}

        {error && (
          <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
            {requiresLogin && (
              <>
                {" "}
                <Link to="/login" className="font-semibold underline">
                  Log in
                </Link>
              </>
            )}
          </div>
        )}
        {message && (
          <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
            {message}
          </p>
        )}

        {user && (
          <p className="mb-4 text-sm text-slate-600">
            Current plan:{" "}
            <span className="font-semibold text-slate-900">
              {currentPlan?.name || "Free"}
            </span>
            {user.subscription?.status === "active" && " · Active"}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          {plans.map((plan) => (
            <section
              key={plan.id}
              className={`rounded-xl border bg-white p-5 ${
                selectedPlan?.id === plan.id
                  ? "border-blue-600 ring-1 ring-blue-600"
                  : "border-slate-200"
              }`}
            >
              <h2 className="text-base font-semibold">{plan.name}</h2>
              <p className="mt-3 text-2xl font-semibold">
                ₹{plan.price}
                <span className="text-sm font-normal text-slate-500"> / month</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlan(plan);
                  setError("");
                  setMessage("");
                }}
                disabled={loading || !user}
                className="mt-5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {user?.subscription?.plan === plan.id
                  ? "Choose this plan again"
                  : `Choose ${plan.name}`}
              </button>
            </section>
          ))}
        </div>

        {selectedPlan && (
          <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Demo checkout</h2>
            <p className="mt-2 text-sm text-slate-600">
              {selectedPlan.name} · ₹{selectedPlan.price} per month
            </p>
            <p className="mt-2 text-xs text-amber-800">
              This is a simulated payment. No real payment will be taken.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDemoPayment}
                disabled={processing}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {processing ? "Processing..." : "Confirm demo payment"}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
