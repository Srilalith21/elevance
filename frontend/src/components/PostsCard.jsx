import { useState } from "react";
import { Link } from "react-router";
import api, { getApiErrorMessage } from "../api";

export default function PostsCard({
  data = {},
  currentUser,
  onDelete,
  onFollowChange,
}) {
  const {
    userName = "",
    description = "",
    image = null,
    postDate = "",
    postDetails = {},
    comments = [],
  } = data;

  const [likes, setLikes] = useState(postDetails.likes ?? 0);
  const [dislikes, setDislikes] = useState(postDetails.dislikes ?? 0);
  const [commentsCount, setCommentsCount] = useState(
    postDetails.comments ?? comments.length,
  );
  const [shares, setShares] = useState(postDetails.shares ?? 0);

  const [userReaction, setUserReaction] = useState(data.userReaction || null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [commentsList, setCommentsList] = useState(comments);
  const [shared, setShared] = useState(false);
  const [pendingAction, setPendingAction] = useState("");
  const [actionError, setActionError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);
  const isFollowing = Boolean(data.isFollowing);

  const handleFollow = async () => {
    const userId = data.postedBy?._id;
    if (!userId || pendingAction) return;

    setActionError("");
    setPendingAction("follow");
    try {
      const { data: response } = isFollowing
        ? await api.delete(`/user/${userId}/follow`)
        : await api.post(`/user/${userId}/follow`);
      const following = response.data.following;
      onFollowChange?.(userId, following, response.data);
    } catch (error) {
      setRequiresLogin(error.response?.status === 401);
      setActionError(
        getApiErrorMessage(error, "Unable to update your follow status."),
      );
    } finally {
      setPendingAction("");
    }
  };

  const handleReaction = async (reaction) => {
    setActionError("");
    setPendingAction("reaction");
    try {
      const { data: response } = await api.post(
        `/post/${data._id}/reaction`,
        { reaction },
      );
      setLikes(response.data.reactions.like ?? 0);
      setDislikes(response.data.reactions.dislike ?? 0);
      setUserReaction(response.data.userReaction);
    } catch (error) {
      setRequiresLogin(error.response?.status === 401);
      setActionError(getApiErrorMessage(error, "Unable to update your reaction."));
    } finally {
      setPendingAction("");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed || pendingAction) return;

    setActionError("");
    setPendingAction("comment");
    try {
      const { data: response } = await api.post(`/post/comment/${data._id}`, {
        comment: trimmed,
      });
      setCommentsList((prev) => [
        ...prev,
        {
          id: response.data.comment._id,
          author: currentUser?.name || "You",
          text: response.data.comment.comment,
        },
      ]);
      setCommentsCount(response.data.commentsCount);
      setCommentInput("");
    } catch (error) {
      setRequiresLogin(error.response?.status === 401);
      setActionError(getApiErrorMessage(error, "Unable to add your comment."));
    } finally {
      setPendingAction("");
    }
  };

  const handleShare = async () => {
    setActionError("");
    setPendingAction("share");
    try {
      const { data: response } = await api.post(`/post/${data._id}/share`);
      setShares(response.data.shares);
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch (error) {
      setRequiresLogin(error.response?.status === 401);
      setActionError(getApiErrorMessage(error, "Unable to share this post."));
    } finally {
      setPendingAction("");
    }
  };

  return (
    <div id={data._id ? `post-${data._id}` : undefined} className="w-full max-w-[600px] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden font-sans">
      {/* Facebook-style Post Header */}
      <div className="post-header px-4 pt-3.5 pb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Circular Avatar */}
          <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-base shrink-0">
            {userName?.[0]?.toUpperCase() || "U"}
          </div>

          {/* Author Name + Timestamp & Globe */}
          <div>
            <div className="text-[15px] font-semibold text-gray-900 hover:underline cursor-pointer leading-snug">
              {userName}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <span>{postDate}</span>
              <span>·</span>
              {/* Globe Icon */}
              <svg
                className="w-3.5 h-3.5 text-gray-500"
                fill="currentColor"
                viewBox="0 0 16 16"
              >
                <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zM1.5 8a6.5 6.5 0 0 1 11.49-4.13c-.33.36-.77.63-1.24.63-.68 0-1.15-.38-1.6-.75-.42-.35-.83-.7-1.45-.7-.72 0-1.25.47-1.69.87-.4.36-.76.68-1.21.68-.55 0-.96-.33-1.36-.66-.32-.26-.64-.52-1.01-.6A6.47 6.47 0 0 1 8 1.5c.34 0 .67.03.99.08-.14.23-.24.5-.24.82 0 .77.56 1.25 1.15 1.75.47.4.95.81 1.1 1.45.14.6-.13 1.2-.43 1.84-.29.62-.6 1.29-.44 2.02.18.82.9 1.25 1.62 1.68.45.27.9.54 1.17.93A6.5 6.5 0 0 1 1.5 8z" />
              </svg>
            </div>
          </div>
          {data.postedBy?._id &&
            currentUser?.id &&
            data.postedBy._id !== currentUser.id && (
              <button
                type="button"
                onClick={handleFollow}
                disabled={pendingAction !== ""}
                className="ml-1 rounded-md px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60"
                aria-label={`${isFollowing ? "Unfollow" : "Follow"} ${userName}`}
              >
                {pendingAction === "follow"
                  ? "Updating..."
                  : isFollowing
                    ? "Following"
                    : "Follow"}
              </button>
            )}
        </div>

        {/* Three-Dots Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="h-9 w-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600 transition-colors"
            aria-label="More options"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 text-sm text-gray-700">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleShare();
                }}
                className="w-full text-left px-3.5 py-2 hover:bg-gray-100"
              >
                Share post
              </button>
              {data.postedBy?._id === currentUser?.id && (
                <button
                  type="button"
                  onClick={() => onDelete?.(data._id)}
                  className="w-full text-left px-3.5 py-2 hover:bg-gray-100 text-red-600"
                >
                  Delete post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Description */}
      {description && (
        <div className="post-description px-4 pb-3 text-[15px] text-gray-900 leading-normal whitespace-pre-line">
          {description}
        </div>
      )}

      {/* Edge-to-Edge Post Image */}
      {image && (
        <div className="post-image w-full bg-gray-100 border-y border-gray-100">
          <img
            src={image}
            alt={`${userName}'s post`}
            className="w-full max-h-[450px] object-cover block"
          />
        </div>
      )}

      {/* Reaction & Engagement Summary Row */}
      <div className="px-4 py-2.5 flex items-center justify-between text-[13px] text-gray-500">
        <div className="flex items-center gap-2">
          {/* Blue Thumb Badge + Count */}
          <div className="flex items-center gap-1.5">
            <span className="h-[18px] w-[18px] rounded-full bg-blue-600 text-white flex items-center justify-center">
              <svg
                className="w-2.5 h-2.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
              </svg>
            </span>
            <span>{likes}</span>
          </div>

          {dislikes > 0 && (
            <span className="text-gray-400">· {dislikes} dislikes</span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowComments((prev) => !prev)}
            className="hover:underline"
          >
            {commentsCount} comments
          </button>
          <span>{shares} shares</span>
        </div>
      </div>

      {actionError && (
        <p role="alert" className="mx-4 mb-2 text-sm text-red-600">
          {actionError}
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

      {/* Facebook-style Action Bar */}
      <div className="post-footer mx-4 py-1 border-t border-gray-200 grid grid-cols-4 gap-1 text-sm font-semibold text-gray-600">
        {/* Like Button */}
        <button
          type="button"
          onClick={() => handleReaction("like")}
          disabled={pendingAction !== ""}
          className={`py-2 rounded-md flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-colors ${
            userReaction === "like" ? "text-blue-600" : "text-gray-600"
          }`}
        >
          <svg
            className="w-5 h-5"
            fill={userReaction === "like" ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"
            />
          </svg>
          <span>Like</span>
        </button>

        {/* Dislike Button */}
        <button
          type="button"
          onClick={() => handleReaction("dislike")}
          disabled={pendingAction !== ""}
          className={`py-2 rounded-md flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-colors ${
            userReaction === "dislike" ? "text-red-600" : "text-gray-600"
          }`}
        >
          <svg
            className="w-5 h-5"
            fill={userReaction === "dislike" ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 15v4a3 3 0 003 3l4-9V2H5.72a2 2 0 00-2 1.7l-1.38 9a2 2 0 002 2.3H10zm7-13h2.67A2.31 2.31 0 0122 4v7a2.31 2.31 0 01-2.33 2H17"
            />
          </svg>
          <span>Dislike</span>
        </button>

        {/* Comment Button */}
        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className="py-2 rounded-md flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span>Comment</span>
        </button>

        {/* Share Button */}
        <button
          type="button"
          onClick={handleShare}
          disabled={pendingAction !== ""}
          className="py-2 rounded-md flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
          <span>{shared ? "Shared" : "Share"}</span>
        </button>
      </div>

      {/* Facebook-style Expandable Comments Drawer */}
      {showComments && (
        <div className="px-4 py-3 border-t border-gray-200 bg-white space-y-3">
          {/* Comment List with Speech Bubbles */}
          {commentsList.length > 0 && (
            <div className="space-y-2.5">
              {commentsList.map((item) => (
                <div key={item.id} className="flex items-start gap-2">
                  <div className="h-8 w-8 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center font-semibold text-xs shrink-0">
                    {item.author?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="bg-gray-100 rounded-2xl px-3.5 py-2 max-w-[85%]">
                    <div className="text-[13px] font-semibold text-gray-900">
                      {item.author}
                    </div>
                    <div className="text-[14px] text-gray-800 leading-snug">
                      {item.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pill Comment Input */}
          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-xs shrink-0">
              Y
            </div>
            <div className="flex-1 flex items-center bg-gray-100 rounded-full px-3.5 py-1.5">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentInput.trim() || pendingAction !== ""}
                className="text-blue-600 disabled:text-gray-400 font-semibold text-xs ml-2"
              >
                Post
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
