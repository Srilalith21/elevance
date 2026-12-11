import { useEffect, useState } from "react";
import { Link } from "react-router";
import NavBar from "../components/NavBar";
import api, { getApiErrorMessage } from "../api";

const formatDate = (date) => {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? "recently"
    : parsedDate.toLocaleDateString();
};

const toQuestionView = (question) => ({
  id: question._id,
  title: question.questionTitle,
  body: question.questionDescription,
  tags: question.questionTags || [],
  votes: question.vote || 0,
  answersCount: question.answers?.length || 0,
  author: question.askedBy?.name || "User",
  askedAt: formatDate(question.createdAt),
  userVote: question.userVote || null,
});

export default function Questions() {
  const [user, setUser] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [votingId, setVotingId] = useState("");
  const [error, setError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [showAskForm, setShowAskForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/auth/me")
      .then(({ data }) => {
        if (active) {
          setUser(data.user);
          setRequiresLogin(false);
        }
      })
      .catch((requestError) => {
        if (active) {
          setRequiresLogin(requestError.response?.status === 401);
          setError(
            getApiErrorMessage(requestError, "Unable to load your profile."),
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "50",
        sort: filter === "votes" ? "votes" : "newest",
      });
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      if (filter === "unanswered") params.set("filter", "unanswered");

      try {
        const { data } = await api.get(`/question?${params.toString()}`);
        if (!active) return;
        setQuestions((data.data || []).map(toQuestionView));
        setTotal(data.total || 0);
        setTotalPages(Math.max(data.totalPages || 1, 1));
          setRequiresLogin(false);
      } catch (requestError) {
        if (!active) return;
        setRequiresLogin(requestError.response?.status === 401);
        setError(getApiErrorMessage(requestError, "Unable to load questions."));
      } finally {
        if (active) setLoading(false);
      }
    }, searchQuery ? 250 : 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [filter, page, refreshKey, searchQuery]);

  const handleVote = async (question) => {
    setError("");
    setVotingId(question.id);
    try {
      const { data } = await api.post(`/question/${question.id}/vote`, {
        vote: "upvote",
      });
      setQuestions((current) =>
        current.map((item) =>
          item.id === question.id
            ? {
                ...item,
                votes: data.data.vote,
                userVote: data.data.userVote,
              }
            : item,
        ),
      );
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setError(getApiErrorMessage(requestError, "Unable to update your vote."));
    } finally {
      setVotingId("");
    }
  };

  const handleAskSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!title.trim() || !body.trim()) {
      setError("Please enter a title and question details.");
      return;
    }

    const questionTags = tagsInput
      .split(",")
      .map((tag) => tag.trim().replace(/^#/, ""))
      .filter(Boolean);

    setSubmitting(true);
    try {
      const { data } = await api.post("/question/create", {
        questionTitle: title.trim(),
        questionDescription: body.trim(),
        questionTags,
      });
      setUser((current) =>
        current ? { ...current, coinPoints: data.coinPoints } : current,
      );
      setTitle("");
      setBody("");
      setTagsInput("");
      setShowAskForm(false);
      setPage(1);
      setSearchQuery("");
      setFilter("newest");
      setRefreshKey((current) => current + 1);
      setRequiresLogin(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setError(
        getApiErrorMessage(requestError, "Unable to publish your question."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <NavBar
        userName={user?.name || "User"}
        coinPoints={user?.coinPoints || 0}
        activeTab="questions"
      />

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">All Questions</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {total} questions
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError("");
              setShowAskForm((current) => !current);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors self-start sm:self-auto"
          >
            {showAskForm ? "Cancel" : "Ask Question"}
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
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

        {showAskForm && (
          <form
            onSubmit={handleAskSubmit}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4"
          >
            <h2 className="text-base font-semibold">Ask a technical question</h2>
            <div>
              <label
                htmlFor="question-title"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Title
              </label>
              <input
                id="question-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                required
                placeholder="What do you need help with?"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label
                htmlFor="question-details"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Details
              </label>
              <textarea
                id="question-details"
                rows={4}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={10000}
                required
                placeholder="Include what you tried and what happened."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label
                htmlFor="question-tags"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Tags (comma separated)
              </label>
              <input
                id="question-tags"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                placeholder="Playwright, API, CI"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAskForm(false)}
                className="px-3.5 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-60"
              >
                {submitting ? "Posting..." : "Post Question"}
              </button>
            </div>
          </form>
        )}

        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <label htmlFor="question-search" className="sr-only">
            Search questions or tags
          </label>
          <input
            id="question-search"
            type="search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search questions or tags..."
            className="flex-1 px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white"
          />
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-medium">
            {[
              ["newest", "Newest"],
              ["votes", "Top Voted"],
              ["unanswered", "Unanswered"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setFilter(value);
                  setPage(1);
                }}
                aria-pressed={filter === value}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  filter === value
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {loading && (
            <p role="status" className="py-6 text-center text-sm text-slate-500">
              Loading questions...
            </p>
          )}
          {!loading && questions.length === 0 && (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
              No questions match your current filter.
            </div>
          )}
          {questions.map((question) => (
            <div
              key={question.id}
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-4"
            >
              <div className="flex flex-col items-center gap-2 shrink-0 w-16 text-center">
                <button
                  type="button"
                  onClick={() => handleVote(question)}
                  disabled={votingId === question.id}
                  aria-label={`Upvote question, currently ${question.votes} votes`}
                  aria-pressed={question.userVote === "upvote"}
                  className={`w-full py-1.5 rounded-lg border text-xs transition-colors disabled:opacity-60 ${
                    question.userVote === "upvote"
                      ? "bg-blue-50 border-blue-200 text-blue-600 font-semibold"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="font-bold text-sm">{question.votes}</div>
                  <div className="text-[11px]">votes</div>
                </button>
                <div className="w-full py-1.5 rounded-lg border border-emerald-600 text-emerald-700 text-xs font-medium">
                  <div className="font-bold text-sm">{question.answersCount}</div>
                  <div className="text-[11px]">answers</div>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/questions/${question.id}`}
                  className="text-base font-semibold text-slate-900 hover:text-blue-600 leading-snug block"
                >
                  {question.title}
                </Link>
                <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                  {question.body}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {question.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setSearchQuery(tag);
                          setPage(1);
                        }}
                        className="px-2 py-0.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <div className="text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {question.author}
                    </span>{" "}
                    · asked {question.askedAt}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 text-sm">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded border border-slate-300 px-3 py-1.5 disabled:opacity-50"
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded border border-slate-300 px-3 py-1.5 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
