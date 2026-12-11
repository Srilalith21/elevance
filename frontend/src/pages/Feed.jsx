import { useEffect, useState } from "react";
import { Link } from "react-router";
import NavBar from "../components/NavBar";
import PostsCard from "../components/PostsCard";
import api, { getApiErrorMessage } from "../api";

const formatPostDate = (date) => {
  if (!date) return "";
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? ""
    : parsedDate.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

const getImageSource = (image) => {
  if (!image) return null;
  return image.startsWith("data:") || image.startsWith("http")
    ? image
    : `data:image/jpeg;base64,${image}`;
};

const toPostCardData = (post) => ({
  ...post,
  userName: post.postedBy?.name || "User",
  image: getImageSource(post.image),
  postDate: formatPostDate(post.createdAt),
  postDetails: {
    likes: post.reactions?.like ?? 0,
    dislikes: post.reactions?.dislike ?? 0,
    comments: post.comments?.length ?? 0,
    shares: post.shares ?? 0,
  },
  comments: (post.comments || []).map((comment) => ({
    id: comment._id,
    author: comment.user?.name || "User",
    text: comment.comment,
  })),
});

export default function Feed() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [userLoading, setUserLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [postError, setPostError] = useState("");
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    let active = true;

    api
      .get("/auth/me")
      .then(({ data }) => {
        if (active) setUser(data.user);
      })
      .catch((requestError) => {
        if (!active) return;
        setRequiresLogin(requestError.response?.status === 401);
        setError(getApiErrorMessage(requestError, "Unable to load your profile."));
      })
      .finally(() => {
        if (active) setUserLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    api
      .get(`/feed/${page}`)
      .then(({ data }) => {
        if (!active) return;
        const pagePosts = Array.isArray(data) ? data : [];
        setPosts((current) =>
          page === 1 ? pagePosts : [...current, ...pagePosts],
        );
        setError("");
      })
      .catch((requestError) => {
        if (!active) return;
        setRequiresLogin(requestError.response?.status === 401);
        setError(getApiErrorMessage(requestError, "Unable to load the feed."));
      })
      .finally(() => {
        if (active) setPostsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, refreshKey]);

  const handleCreatePost = async (event) => {
    event.preventDefault();
    setPostError("");

    if (!description.trim()) {
      setPostError("Write something before publishing your post.");
      return;
    }
    if (imageFile && imageFile.size > 5 * 1024 * 1024) {
      setPostError("Images must be 5 MB or smaller.");
      return;
    }

    const formData = new FormData();
    formData.append("description", description.trim());
    if (imageFile) formData.append("image", imageFile);

    setPosting(true);
    try {
      const { data } = await api.post("/post/create", formData);
      setUser((current) =>
        current ? { ...current, coinPoints: data.coinPoints } : current,
      );
      setPostsLoading(true);
      setDescription("");
      setImageFile(null);
      setPage(1);
      setPosts([]);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setPostError(
        getApiErrorMessage(requestError, "Unable to publish your post."),
      );
    } finally {
      setPosting(false);
    }
  };

  const handleDeletePost = async (postId) => {
    setError("");
    try {
      await api.delete(`/post/${postId}`);
      setPosts((current) => current.filter((post) => post._id !== postId));
    } catch (requestError) {
      setRequiresLogin(requestError.response?.status === 401);
      setError(getApiErrorMessage(requestError, "Unable to delete this post."));
    }
  };

  const handleFollowChange = (userId, following, followData) => {
    setPosts((current) =>
      current.map((post) =>
        post.postedBy?._id === userId ? { ...post, isFollowing: following } : post,
      ),
    );
    setUser((current) =>
      current
        ? { ...current, following: followData.followingCount }
        : current,
    );
  };

  const trendingPosts = [...posts]
    .sort(
      (a, b) =>
        (b.reactions?.like ?? 0) - (a.reactions?.like ?? 0),
    )
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar
        userName={user?.name || "User"}
        coinPoints={user?.coinPoints || 0}
        activeTab="posts"
      />

      <main className="max-w-6xl mx-auto px-4 py-6 flex flex-col lg:flex-row justify-center items-start gap-6">
        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-20">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm text-center">
            <div className="h-14 w-14 mx-auto rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xl">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <h2 className="mt-3 text-base font-semibold text-gray-900">
              {user?.name || (userLoading ? "Loading profile..." : "Profile")}
            </h2>
            <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-2 divide-x divide-gray-100">
              <div>
                <div className="text-sm font-bold text-gray-900">
                  {user?.followers ?? 0}
                </div>
                <div className="text-xs text-gray-500">Followers</div>
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  {user?.following ?? 0}
                </div>
                <div className="text-xs text-gray-500">Following</div>
              </div>
            </div>
            <Link
              to="/profile"
              className="mt-4 block w-full py-1.5 px-3 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              View Profile
            </Link>
          </div>
        </aside>

        <section className="w-full max-w-[600px] space-y-4">
          <form
            onSubmit={handleCreatePost}
            className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm"
          >
            <label htmlFor="post-description" className="sr-only">
              Write a post
            </label>
            <textarea
              id="post-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Share an update with the community..."
              rows={3}
              maxLength={5000}
              className="w-full resize-y rounded-lg border border-gray-200 p-3 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
            />
            {postError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {postError}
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
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="text-sm text-gray-600">
                Add image
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    setImageFile(event.target.files?.[0] || null)
                  }
                  className="ml-2 max-w-[210px] text-xs"
                />
              </label>
              <button
                type="submit"
                disabled={posting}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {posting ? "Publishing..." : "Publish"}
              </button>
            </div>
          </form>

          {error && (
            <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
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

          {posts.map((post) => (
            <PostsCard
              key={post._id}
              data={toPostCardData(post)}
              currentUser={user}
              onDelete={handleDeletePost}
              onFollowChange={handleFollowChange}
            />
          ))}

          {postsLoading && (
            <p role="status" className="py-6 text-center text-sm text-gray-500">
              Loading posts...
            </p>
          )}
          {!postsLoading && !error && posts.length === 0 && (
            <p className="rounded-xl bg-white p-6 text-center text-sm text-gray-500">
              No posts yet. Be the first to share an update.
            </p>
          )}
          {!postsLoading && posts.length === page * 10 && (
            <button
              type="button"
              onClick={() => {
                setPostsLoading(true);
                setPage((current) => current + 1);
              }}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Load more
            </button>
          )}
        </section>

        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-20">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
              Trending Posts
            </h3>
            {trendingPosts.length > 0 ? (
              <div className="space-y-3">
                {trendingPosts.map((post) => (
                  <div
                    key={post._id}
                    className="pb-2.5 border-b border-gray-100 last:border-b-0 last:pb-0"
                  >
                    <p className="text-sm font-medium text-gray-900 leading-snug">
                      {post.description}
                    </p>
                    <span className="text-xs text-gray-500">
                      {post.postedBy?.name || "User"} ·{" "}
                      {post.reactions?.like ?? 0} likes
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No posts to show yet.</p>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
