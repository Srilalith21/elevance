import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import NavBar from "../components/NavBar";
import api, { getApiErrorMessage } from "../api";

export default function QuestionDetail() {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [voting, setVoting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTags, setEditTags] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [requiresLogin, setRequiresLogin] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([api.get(`/question/${questionId}`), api.get("/auth/me")])
      .then(([questionResponse, userResponse]) => {
        if (!active) return;
        const loadedQuestion = questionResponse.data.data;
        setQuestion(loadedQuestion);
        setUser(userResponse.data.user);
        setRequiresLogin(false);
        setEditTitle(loadedQuestion.questionTitle);
        setEditDescription(loadedQuestion.questionDescription);
        setEditTags((loadedQuestion.questionTags || []).join(", "));
      })
      .catch((requestError) => {
        if (active) {
          setRequiresLogin(requestError.response?.status === 401);
          setError(
            getApiErrorMessage(requestError, "Unable to load this question."),
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [questionId]);

  const handleVote = async () => {
    setError("");
    setVoting(true);
    try {
      const { data } = await api.post(`/question/${questionId}/vote`, {
        vote: "upvote",
      });
      setQuestion(data.data);
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setError(getApiErrorMessage(requestError, "Unable to update your vote."));
    } finally {
      setVoting(false);
    }
  };

  const handleAnswerSubmit = async (event) => {
    event.preventDefault();
    if (!answer.trim()) {
      setError("Enter an answer before submitting.");
      return;
    }

    setError("");
    setSubmittingAnswer(true);
    try {
      const { data } = await api.post(`/answer/${questionId}`, {
        answer: answer.trim(),
      });
      setQuestion(data.data);
      setUser((current) =>
        current ? { ...current, coinPoints: data.coinPoints } : current,
      );
      setAnswer("");
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setError(getApiErrorMessage(requestError, "Unable to submit your answer."));
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!editTitle.trim() || !editDescription.trim()) {
      setError("Question title and details are required.");
      return;
    }

    const questionTags = editTags
      .split(",")
      .map((tag) => tag.trim().replace(/^#/, ""))
      .filter(Boolean);

    setError("");
    setSavingEdit(true);
    try {
      const { data } = await api.patch(`/question/${questionId}`, {
        questionTitle: editTitle.trim(),
        questionDescription: editDescription.trim(),
        questionTags,
      });
      setQuestion((current) => ({ ...current, ...data.data }));
      setEditing(false);
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setError(getApiErrorMessage(requestError, "Unable to update this question."));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this question? This cannot be undone.")) return;

    setError("");
    try {
      await api.delete(`/question/${questionId}`);
      navigate("/questions", { replace: true });
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setError(getApiErrorMessage(requestError, "Unable to delete this question."));
    }
  };

  const isOwner =
    question?.askedBy?._id?.toString() === user?.id?.toString();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <NavBar
        userName={user?.name || "User"}
        coinPoints={user?.coinPoints || 0}
        activeTab="questions"
      />
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        <Link
          to="/questions"
          className="inline-block text-sm font-medium text-blue-700 hover:underline"
        >
          ← All questions
        </Link>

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
        {loading && (
          <p role="status" className="py-8 text-center text-sm text-slate-500">
            Loading question...
          </p>
        )}
        {!loading && question && (
          <>
            <article className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              {editing ? (
                <form onSubmit={handleSaveEdit} className="space-y-4">
                  <label className="block text-sm font-medium">
                    Title
                    <input
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      maxLength={200}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-sm font-medium">
                    Details
                    <textarea
                      value={editDescription}
                      onChange={(event) => setEditDescription(event.target.value)}
                      rows={5}
                      maxLength={10000}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-sm font-medium">
                    Tags
                    <input
                      value={editTags}
                      onChange={(event) => setEditTags(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingEdit}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                    >
                      {savingEdit ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <h1 className="text-xl font-bold text-slate-900">
                      {question.questionTitle}
                    </h1>
                    {isOwner && (
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(true)}
                          className="rounded border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={handleDelete}
                          className="rounded border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(question.questionTags || []).map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {question.questionDescription}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="text-xs text-slate-500">
                      Asked by{" "}
                      <span className="font-medium text-slate-700">
                        {question.askedBy?.name || "User"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleVote}
                      disabled={voting}
                      aria-pressed={question.userVote === "upvote"}
                      className={`rounded-lg border px-3 py-1.5 text-sm disabled:opacity-60 ${
                        question.userVote === "upvote"
                          ? "border-blue-300 bg-blue-50 text-blue-700"
                          : "border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      ▲ {question.vote || 0} votes
                    </button>
                  </div>
                </>
              )}
            </article>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold">
                {question.answers?.length || 0} Answers
              </h2>
              {(question.answers || []).map((item) => (
                <article
                  key={item._id}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {item.answerDescription}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">
                    Answered by{" "}
                    <span className="font-medium text-slate-700">
                      {item.answeredBy?.name || "User"}
                    </span>
                  </p>
                </article>
              ))}
            </section>

            <form
              onSubmit={handleAnswerSubmit}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <label
                htmlFor="answer"
                className="block text-base font-semibold text-slate-900"
              >
                Your Answer
              </label>
              <textarea
                id="answer"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                rows={4}
                maxLength={10000}
                required
                placeholder="Share a helpful, detailed answer..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-600"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submittingAnswer}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                >
                  {submittingAnswer ? "Submitting..." : "Post Answer"}
                </button>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
