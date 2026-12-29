import React, { useState } from "react";
import { Heart, MessageSquare, Repeat, Share2, MoreHorizontal, ShieldCheck, Trash2 } from "lucide-react";
import { Avatar } from "../ui/Avatar";
import { usePostStore } from "../../store/usePostStore";
import { useAuthStore } from "../../store/useAuthStore";
import { axiosInstance } from "../../lib/axios";
import toast from "react-hot-toast";

const REACTION_EMOJIS = [
  { type: "like", emoji: "❤️" },
  { type: "love", emoji: "🔥" },
  { type: "laugh", emoji: "😂" },
  { type: "wow", emoji: "😮" },
  { type: "sad", emoji: "😢" },
];

export const PostCard = ({ post }) => {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentInput, setCommentInput] = useState("");
  const { reactToPost, deletePost } = usePostStore();
  const { authUser } = useAuthStore();

  const isOwner = post.author?._id === authUser?._id;
  const userReaction = post.reactions?.find((r) => r.user === authUser?._id);

  const handleFetchComments = async () => {
    if (!showComments) {
      try {
        const res = await axiosInstance.get(`/posts/${post._id}/comments`);
        setComments(res.data);
      } catch {
        toast.error("Could not load comments");
      }
    }
    setShowComments(!showComments);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    try {
      const res = await axiosInstance.post(`/posts/${post._id}/comment`, {
        content: commentInput.trim(),
      });
      setComments([res.data, ...comments]);
      setCommentInput("");
      toast.success("Comment added!");
    } catch {
      toast.error("Failed to add comment");
    }
  };

  return (
    <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 hover:border-slate-700/80 transition-all shadow-lg">
      {/* Author Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar src={post.author?.profilePic} name={post.author?.fullName} size="md" />
          <div>
            <div className="flex items-center gap-1.5 font-bold text-sm text-slate-100">
              <span>{post.author?.fullName}</span>
              {post.author?.verificationState && post.author?.verificationState !== "unverified" && (
                <ShieldCheck className="size-4 text-indigo-400" />
              )}
            </div>
            <div className="text-xs text-slate-400">
              @{post.author?.username || "user"} • {new Date(post.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        {isOwner && (
          <button
            onClick={() => deletePost(post._id)}
            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>

      {/* Post Text */}
      {post.content && (
        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
          {post.content}
        </p>
      )}

      {/* Post Media */}
      {post.media && post.media.length > 0 && (
        <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 max-h-96 flex items-center justify-center">
          {post.media[0].type === "video" ? (
            <video src={post.media[0].url} controls className="max-h-96 w-full object-cover" />
          ) : (
            <img src={post.media[0].url} alt="Post Attachment" className="max-h-96 w-full object-cover" />
          )}
        </div>
      )}

      {/* Post Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((t, idx) => (
            <span key={idx} className="text-xs font-semibold text-indigo-400 hover:underline">
              #{t}
            </span>
          ))}
        </div>
      )}

      {/* Action Bar */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-400">
        <div className="flex items-center gap-1">
          {REACTION_EMOJIS.map((r) => (
            <button
              key={r.type}
              onClick={() => reactToPost(post._id, r.type)}
              className={`p-1.5 rounded-lg hover:bg-slate-800 transition-transform ${
                userReaction?.type === r.type ? "bg-indigo-500/20 scale-110" : ""
              }`}
            >
              {r.emoji}
            </button>
          ))}
          <span className="font-bold text-slate-300 ml-1">{post.reactions?.length || 0}</span>
        </div>

        <button
          onClick={handleFetchComments}
          className="flex items-center gap-1.5 hover:text-slate-200 cursor-pointer"
        >
          <MessageSquare className="size-4" />
          <span>{post.commentsCount || 0} Comments</span>
        </button>

        <button className="flex items-center gap-1.5 hover:text-slate-200 cursor-pointer">
          <Repeat className="size-4" />
          <span>{post.repostCount || 0} Reposts</span>
        </button>
      </div>

      {/* Comment Section */}
      {showComments && (
        <div className="pt-3 border-t border-slate-800/80 space-y-3">
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!commentInput.trim()}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white disabled:opacity-40"
            >
              Comment
            </button>
          </form>

          <div className="space-y-2">
            {comments.map((c) => (
              <div key={c._id} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                <div className="font-bold text-indigo-400 mb-0.5">{c.author?.fullName}</div>
                <div className="text-slate-300">{c.content}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

