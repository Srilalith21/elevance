import React, { useState } from "react";
import NavBar from "../components/NavBar";
import PostsCard from "../components/PostsCard";

export default function Feed() {
  const [selectedTag, setSelectedTag] = useState(null);
  const [followedUsers, setFollowedUsers] = useState({});

  const userStats = {
    name: "John Doe",
    plan: "Silver Plan",
    reputation: 340,
    postsCount: 18,
    bookmarkedCount: 12,
  };

  const trendingTags = [
    { tag: "#Playwright", posts: "142 posts" },
    { tag: "#Automation", posts: "98 posts" },
    { tag: "#ReactTesting", posts: "76 posts" },
    { tag: "#APITesting", posts: "64 posts" },
    { tag: "#CICD", posts: "51 posts" },
  ];

  const trendingPosts = [
    {
      id: 1,
      title: "How we reduced flaky E2E tests by 80% in CI",
      author: "Priya Sharma",
      likes: 89,
    },
    {
      id: 2,
      title: "Cypress vs Playwright 2026 benchmark results",
      author: "Marcus Vance",
      likes: 64,
    },
    {
      id: 3,
      title: "RestAssured API framework folder structure template",
      author: "Elena Rostova",
      likes: 47,
    },
  ];

  const suggestedMembers = [
    { id: 1, name: "Sarah Jenkins", role: "SDET Lead", rep: "1,240 rep" },
    { id: 2, name: "Arjun Mehta", role: "QA Architect", rep: "890 rep" },
    { id: 3, name: "Liam O'Connor", role: "Automation Eng", rep: "520 rep" },
  ];

  const toggleFollow = (id) => {
    setFollowedUsers((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      <main className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row justify-center items-start gap-6">
        {/* Left Sidebar: Profile Summary, Feed Filters & Trending Hashtags */}
        <aside className="w-full lg:w-[20rem] shrink-0 space-y-4 sticky top-20">
          {/* User Quick Summary Card */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div className="h-11 w-11 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-base">
                {userStats.name[0].toUpperCase()}
              </div>
              <div>
                <h2 className="text-sm font-semibold text-gray-900">
                  {userStats.name}
                </h2>
                <span className="inline-block mt-0.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  {userStats.plan}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 text-center">
              <div>
                <div className="text-sm font-bold text-gray-900">
                  {userStats.reputation}
                </div>
                <div className="text-[11px] text-gray-500">Reputation</div>
              </div>
              <div className="border-x border-gray-100">
                <div className="text-sm font-bold text-gray-900">
                  {userStats.postsCount}
                </div>
                <div className="text-[11px] text-gray-500">Posts</div>
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  {userStats.bookmarkedCount}
                </div>
                <div className="text-[11px] text-gray-500">Saved</div>
              </div>
            </div>
          </div>

          {/* Feed Navigation Shortcuts */}
          <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm space-y-1 text-sm">
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={`w-full text-left px-3 py-2 rounded-lg font-medium transition-colors ${
                selectedTag === null
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              All Community Posts
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Following Feed
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Bookmarked Posts
            </button>
          </div>

          {/* Trending Hashtags */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Trending Hashtags
              </h3>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {trendingTags.map((item) => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => setSelectedTag(item.tag)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                    selectedTag === item.tag
                      ? "bg-blue-50 text-blue-600 font-medium"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span>{item.tag}</span>
                  <span className="text-xs text-gray-400">{item.posts}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Center Posts Container */}
        <section className="w-full max-w-[600px] space-y-4">
          {selectedTag && (
            <div className="bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between text-sm">
              <span className="text-gray-600">
                Showing posts tagged{" "}
                <strong className="text-blue-600">{selectedTag}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="text-xs text-gray-500 hover:text-gray-800"
              >
                Reset
              </button>
            </div>
          )}

          <PostsCard />
          <PostsCard />
        </section>

        {/* Right Sidebar: Trending Posts & Who to Follow */}
        <aside className="w-full lg:w-[20rem] shrink-0 space-y-4 sticky top-20">
          {/* Trending Posts */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
              Trending Posts
            </h3>
            <div className="space-y-3">
              {trendingPosts.map((post, idx) => (
                <div
                  key={post.id}
                  className="pb-2.5 border-b border-gray-100 last:border-b-0 last:pb-0"
                >
                  <a
                    href={`#post-${post.id}`}
                    className="text-sm font-medium text-gray-900 hover:text-blue-600 leading-snug block"
                  >
                    <span className="text-gray-400 mr-1.5">#{idx + 1}</span>
                    {post.title}
                  </a>
                  <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
                    <span>{post.author}</span>
                    <span>{post.likes} likes</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Who to Follow */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
              Suggested Members
            </h3>
            <div className="space-y-3">
              {suggestedMembers.map((member) => {
                const isFollowing = !!followedUsers[member.id];
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-9 w-9 rounded-full bg-slate-800 text-white flex items-center justify-center font-semibold text-xs shrink-0">
                        {member.name[0].toUpperCase()}
                      </div>
                      <div className="truncate">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {member.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {member.role} · {member.rep}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFollow(member.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 transition-colors ${
                        isFollowing
                          ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
