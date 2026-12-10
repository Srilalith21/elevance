import React from "react";
import NavBar from "../components/NavBar";
import PostsCard from "../components/PostsCard";

export default function Feed() {
  const data = {
    name: "John Doe",
    followers: 128,
    following: 54,
    posts: [
      {
        id: 1,
        userName: "John Doe",
        description:
          "Just deployed our new automated regression pipeline using Playwright and GitHub Actions! Cut test execution time by 45%.",
        image: "https://via.placeholder.com/800x450",
        postDate: "December 10 at 2:30 PM",
        postDetails: { likes: 24, dislikes: 2, comments: 5, shares: 3 },
      },
      {
        id: 2,
        userName: "Priya Sharma",
        description:
          "Tip for API testing: Always validate schema contracts alongside status codes to catch breaking backend changes early.",
        image: null,
        postDate: "December 10 at 11:15 AM",
        postDetails: { likes: 42, dislikes: 0, comments: 9, shares: 7 },
      },
      {
        id: 3,
        userName: "Marcus Vance",
        description:
          "Sharing our Docker Compose setup for running parallel Selenium Grid nodes locally without memory spikes.",
        image: "https://via.placeholder.com/800x400",
        postDate: "December 9 at 6:45 PM",
        postDetails: { likes: 31, dislikes: 1, comments: 6, shares: 11 },
      },
      {
        id: 4,
        userName: "Elena Rostova",
        description:
          "Finally hit 500 reputation points on the QA platform! Happy to help review test architecture questions.",
        image: null,
        postDate: "December 9 at 1:20 PM",
        postDetails: { likes: 56, dislikes: 0, comments: 14, shares: 2 },
      },
      {
        id: 5,
        userName: "Arjun Mehta",
        description:
          "Load testing results from our latest k6 run: 10k concurrent virtual users with p95 latency under 180ms.",
        image: "https://via.placeholder.com/800x420",
        postDate: "December 8 at 4:10 PM",
        postDetails: { likes: 38, dislikes: 1, comments: 8, shares: 5 },
      },
    ],
    treandingPosts: [
      {
        id: 101,
        title: "How we reduced flaky E2E tests by 80% in CI",
        author: "Priya Sharma",
        likes: 89,
      },
      {
        id: 102,
        title: "Cypress vs Playwright benchmark results",
        author: "Marcus Vance",
        likes: 64,
      },
      {
        id: 103,
        title: "RestAssured API framework folder structure",
        author: "Elena Rostova",
        likes: 47,
      },
      {
        id: 104,
        title: "Automating OAuth2 token refresh in Postman & Newman",
        author: "Arjun Mehta",
        likes: 39,
      },
      {
        id: 105,
        title: "Checklist for zero-downtime database migration testing",
        author: "Sarah Jenkins",
        likes: 33,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      <main className="max-w-6xl mx-auto px-4 py-6 flex flex-col lg:flex-row justify-center items-start gap-6">
        {/* Left Sidebar: Minimal Profile Card */}
        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-20">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm text-center">
            <div className="h-14 w-14 mx-auto rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xl">
              {data.name?.[0]?.toUpperCase() || "U"}
            </div>

            <h2 className="mt-3 text-base font-semibold text-gray-900">
              {data.name}
            </h2>

            <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-2 divide-x divide-gray-100">
              <div>
                <div className="text-sm font-bold text-gray-900">
                  {data.followers}
                </div>
                <div className="text-xs text-gray-500">Followers</div>
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  {data.following}
                </div>
                <div className="text-xs text-gray-500">Following</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {}}
              className="mt-4 w-full py-1.5 px-3 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Edit Profile
            </button>
          </div>
        </aside>

        {/* Center Posts Container */}
        <section className="w-full max-w-[600px] space-y-4">
          {data.posts.map((post) => (
            <PostsCard
              key={post.id}
              userName={post.userName}
              description={post.description}
              image={post.image}
              postDate={post.postDate}
              postDetails={post.postDetails}
            />
          ))}
        </section>

        {/* Right Sidebar: Minimal Trending Posts */}
        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-20">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
              Trending Posts
            </h3>
            <div className="space-y-3">
              {data.treandingPosts.map((post, index) => (
                <div
                  key={post.id || index}
                  className="pb-2.5 border-b border-gray-100 last:border-b-0 last:pb-0"
                >
                  <a
                    href={`#post-${post.id}`}
                    className="text-sm font-medium text-gray-900 hover:text-blue-600 leading-snug block"
                  >
                    {post.title}
                  </a>
                  <span className="text-xs text-gray-500">
                    {post.author} · {post.likes} likes
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}