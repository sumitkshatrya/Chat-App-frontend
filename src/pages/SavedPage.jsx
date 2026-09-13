import React, { useEffect } from "react";
import { Bookmark, MessageSquare, Trash2, ArrowRight } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { formatMessageTime } from "../lib/utils";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";

const SavedPage = () => {
  const { savedMessages, getSavedMessages, toggleSaveMessage, setSelectedUser } = useChatStore();

  useEffect(() => {
    getSavedMessages();
  }, [getSavedMessages]);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Bookmark className="size-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Saved Messages & Notes</h1>
            <p className="text-xs text-slate-400">
              Access all your bookmarked messages and important team references.
            </p>
          </div>
        </div>

        {/* Saved List */}
        <div className="space-y-3">
          {savedMessages.map((m) => (
            <div
              key={m._id}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-slate-700"
            >
              <div className="flex items-start gap-3 min-w-0">
                <Avatar
                  src={m.senderId?.profilePic}
                  name={m.senderId?.fullName || "User"}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-200">
                      {m.senderId?.fullName || "User"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {formatMessageTime(m.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-2">{m.text}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => toggleSaveMessage(m._id)}
                  icon={Trash2}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}

          {savedMessages.length === 0 && (
            <div className="py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
              <Bookmark className="size-10 text-slate-600 mx-auto mb-3" />
              <div>No saved messages yet.</div>
              <div className="text-xs text-slate-600 mt-1">
                Hover over any message in your chats and click the bookmark icon to save it here.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SavedPage;

