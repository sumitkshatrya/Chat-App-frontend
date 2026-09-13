import React, { useState, useEffect } from "react";
import { Plus, Rss, Filter, Sparkles } from "lucide-react";
import { Button } from "../components/ui/Button";
import { PostComposerModal } from "../components/posts/PostComposerModal";
import { PostCard } from "../components/posts/PostCard";
import { usePostStore } from "../store/usePostStore";

const FeedPage = () => {
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const { posts, fetchFeedPosts, isLoadingPosts } = usePostStore();

  useEffect(() => {
    fetchFeedPosts(activeFilter);
  }, [activeFilter]);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-6">
      <div className="max-w-3xl mx-auto w-full space-y-6">
        {/* Feed Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Rss className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Social Activity Feed</h1>
              <p className="text-xs text-slate-400">
                Explore real-time posts, media updates, polls, and discussions across your network.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => setIsComposerOpen(true)}
          >
            Create Post
          </Button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
          {[
            { id: "all", label: "🌟 All Updates" },
            { id: "following", label: "👥 Following" },
            { id: "friends", label: "🤝 Friends" },
            { id: "personal", label: "👤 My Posts" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                activeFilter === f.id
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Post Feed List */}
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}

          {posts.length === 0 && !isLoadingPosts && (
            <div className="py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
              <Rss className="size-10 text-slate-600 mx-auto mb-3" />
              <div>No posts found in this feed yet.</div>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setIsComposerOpen(true)}
              >
                Create First Post
              </Button>
            </div>
          )}
        </div>
      </div>

      <PostComposerModal
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
      />
    </div>
  );
};

export default FeedPage;

