import React, { useState, useEffect } from "react";
import { X, Send, Heart } from "lucide-react";
import { axiosInstance } from "../../lib/axios";
import { Avatar } from "../ui/Avatar";
import toast from "react-hot-toast";

export const ReelCommentsDrawer = ({ isOpen, onClose, reelId }) => {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchComments = async () => {
    if (!reelId) return;
    try {
      const res = await axiosInstance.get(`/reels/${reelId}/comments`);
      setComments(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchComments();
  }, [isOpen, reelId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await axiosInstance.post(`/reels/${reelId}/comments`, { text: text.trim() });
      setComments([res.data, ...comments]);
      setText("");
    } catch (e) {
      toast.error("Failed to add comment");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 flex flex-col h-full shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-slate-100 text-sm">Comments ({comments.length})</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-200 rounded-lg cursor-pointer">
            <X className="size-4" />
          </button>
        </div>

        {/* Comment List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {comments.map((c) => (
            <div key={c._id} className="flex gap-3 p-2.5 rounded-xl bg-slate-950/50 border border-slate-800">
              <Avatar src={c.user?.profilePic} name={c.user?.fullName} size="xs" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-slate-200 mb-0.5">{c.user?.fullName}</div>
                <div className="text-xs text-slate-300">{c.text}</div>
              </div>
            </div>
          ))}

          {comments.length === 0 && !loading && (
            <div className="py-12 text-center text-slate-500 text-xs">No comments yet. Be the first to comment!</div>
          )}
        </div>

        {/* Input */}
        <div className="p-3 bg-slate-900 border-t border-slate-800">
          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white cursor-pointer"
            >
              <Send className="size-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

