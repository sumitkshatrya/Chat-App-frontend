import React, { useState, useEffect } from "react";
import { X, Eye, Heart, Send, Trash2 } from "lucide-react";
import { Avatar } from "../ui/Avatar";
import { axiosInstance } from "../../lib/axios";
import { useAuthStore } from "../../store/useAuthStore";
import { useChatStore } from "../../store/useChatStore";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const REACTION_EMOJIS = ["❤️", "🔥", "😂", "👏", "😮", "👍"];

export const StatusViewerModal = ({ isOpen, onClose, userStatusGroup, onDeleted }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [replyText, setReplyText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const { authUser } = useAuthStore();
  const { setSelectedUser, sendMessage } = useChatStore();
  const navigate = useNavigate();

  const statuses = userStatusGroup?.statuses || [];
  const currentStatus = statuses[currentIndex];

  useEffect(() => {
    if (currentStatus && isOpen) {
      // Record view
      axiosInstance.post(`/status/${currentStatus._id}/view`).catch(() => {});
    }
  }, [currentStatus, isOpen]);

  // Auto-advance story interval
  useEffect(() => {
    if (!isOpen || !statuses.length || isDeleting) return;

    const timer = setTimeout(() => {
      if (currentIndex < statuses.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        onClose();
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [currentIndex, isOpen, statuses.length, onClose, isDeleting]);

  if (!isOpen || !currentStatus) return null;

  const isOwner = userStatusGroup.user._id === authUser._id;

  const handleReact = async (emoji) => {
    try {
      await axiosInstance.post(`/status/${currentStatus._id}/react`, { emoji });
      toast.success(`Reacted with ${emoji}`);
    } catch {
      toast.error("Could not send reaction");
    }
  };

  const handleDeleteStatus = async () => {
    if (!currentStatus) return;
    setIsDeleting(true);
    try {
      await axiosInstance.delete(`/status/${currentStatus._id}`);
      toast.success("Status deleted");
      if (onDeleted) onDeleted();
      onClose();
    } catch {
      toast.error("Failed to delete status");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReplyToStatus = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    try {
      setSelectedUser(userStatusGroup.user);
      await sendMessage({
        text: `Replying to status: "${replyText.trim()}"`,
      });
      toast.success("Reply sent to DM!");
      setReplyText("");
      onClose();
      navigate("/");
    } catch {
      toast.error("Failed to send reply");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-sm h-[75vh] bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col relative shadow-2xl">
        {/* Story Segmented Progress Bar */}
        <div className="absolute top-3 left-3 right-3 z-30 flex gap-1">
          {statuses.map((_, idx) => (
            <div
              key={idx}
              className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden"
            >
              <div
                className={`h-full bg-white transition-all duration-300 ${
                  idx < currentIndex
                    ? "w-full"
                    : idx === currentIndex
                    ? "w-full animate-pulse"
                    : "w-0"
                }`}
              />
            </div>
          ))}
        </div>

        {/* Story Header */}
        <div className="absolute top-6 left-3 right-3 z-30 flex items-center justify-between">
          <div className="flex items-center gap-2.5 bg-slate-950/40 p-1.5 rounded-full backdrop-blur-md">
            <Avatar src={userStatusGroup.user.profilePic} name={userStatusGroup.user.fullName} size="xs" />
            <span className="text-xs font-semibold text-white">{userStatusGroup.user.fullName}</span>
          </div>

          <div className="flex items-center gap-1 bg-slate-950/40 p-1 rounded-full backdrop-blur-md">
            {isOwner && (
              <button
                onClick={handleDeleteStatus}
                disabled={isDeleting}
                title="Delete this status"
                className="p-1 text-rose-400 hover:bg-rose-500/20 rounded-full cursor-pointer transition-colors"
              >
                <Trash2 className="size-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 text-white hover:bg-white/20 rounded-full cursor-pointer"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Story Main Canvas */}
        <div className="flex-1 flex flex-col items-center justify-center relative bg-slate-950 overflow-hidden">
          {currentStatus.type === "text" ? (
            <div
              className="size-full flex flex-col items-center justify-center p-8 text-center text-white font-bold text-lg leading-snug"
              style={{ backgroundColor: currentStatus.backgroundColor || "#4f46e5" }}
            >
              {currentStatus.content}
            </div>
          ) : currentStatus.type === "video" ? (
            <video src={currentStatus.content} autoPlay muted className="size-full object-cover" />
          ) : (
            <img src={currentStatus.content} alt="Story" className="size-full object-cover" />
          )}

          {currentStatus.caption && (
            <div className="absolute bottom-16 left-4 right-4 bg-slate-950/80 backdrop-blur-md p-3 rounded-2xl text-xs text-white text-center border border-slate-800">
              {currentStatus.caption}
            </div>
          )}
        </div>

        {/* Footer: Reactions & Reply Bar */}
        <div className="p-3 bg-slate-900 border-t border-slate-800 flex flex-col gap-2 z-30">
          {isOwner ? (
            <div className="flex items-center justify-between text-xs text-slate-400 px-2 py-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Eye className="size-4 text-indigo-400" />
                <span>{currentStatus.views?.length || 0} Views</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-500">
                  {new Date(currentStatus.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
                <button
                  onClick={handleDeleteStatus}
                  disabled={isDeleting}
                  className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Quick Emojis */}
              <div className="flex items-center justify-around py-1">
                {REACTION_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReact(emoji)}
                    className="text-lg hover:scale-125 transition-transform cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Reply Form */}
              <form onSubmit={handleReplyToStatus} className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Send direct message reply..."
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white cursor-pointer"
                >
                  <Send className="size-3.5" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};


