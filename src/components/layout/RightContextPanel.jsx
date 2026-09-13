import React, { useState } from "react";
import {
  X,
  Users,
  Pin,
  Image as ImageIcon,
  Sparkles,
  Shield,
  FileText,
  Clock,
  Mail,
  Info,
} from "lucide-react";
import { useChatStore } from "../../store/useChatStore";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

export const RightContextPanel = ({ onClose }) => {
  const { selectedUser, selectedGroup, messages, groupMessages, summarizeCurrentChat } =
    useChatStore();
  const [aiSummary, setAiSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  const activeMessages = selectedGroup ? groupMessages : messages;

  // Extract shared media images
  const mediaItems = activeMessages.filter((m) => m.image);
  // Extract pinned messages
  const pinnedItems = activeMessages.filter((m) => m.isPinned);

  const handleGenerateSummary = async () => {
    setIsSummarizing(true);
    const summary = await summarizeCurrentChat(activeMessages);
    if (summary) setAiSummary(summary);
    setIsSummarizing(false);
  };

  if (!selectedUser && !selectedGroup) return null;

  return (
    <aside className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col h-full shrink-0 select-none overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Info className="size-4 text-slate-400" />
          <span className="font-semibold text-slate-200 text-sm">
            {selectedGroup ? "Group Details" : "Contact Information"}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Main Profile Info */}
      <div className="p-6 text-center border-b border-slate-800/60 flex flex-col items-center">
        {selectedGroup ? (
          <div className="size-20 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-2xl mb-3 border border-indigo-500/30">
            <Users className="size-8" />
          </div>
        ) : (
          <Avatar
            src={selectedUser?.profilePic}
            name={selectedUser?.fullName}
            status={selectedUser?.status || "online"}
            size="xl"
            className="mb-3"
          />
        )}

        <h3 className="font-bold text-slate-100 text-base">
          {selectedGroup ? selectedGroup.name : selectedUser?.fullName}
        </h3>

        <p className="text-xs text-slate-400 mt-1 max-w-[220px]">
          {selectedGroup
            ? selectedGroup.description || `${selectedGroup.members?.length || 0} active members`
            : selectedUser?.bio || "No status bio available."}
        </p>

        {!selectedGroup && selectedUser?.email && (
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-3 bg-slate-950/50 px-3 py-1.5 rounded-full border border-slate-800">
            <Mail className="size-3.5" />
            <span>{selectedUser.email}</span>
          </div>
        )}
      </div>

      {/* AI Summary Section */}
      <div className="p-4 border-b border-slate-800/60">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-300">
            <Sparkles className="size-3.5 text-purple-400" />
            <span>AI Conversation Summary</span>
          </div>
        </div>

        {aiSummary ? (
          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
            {aiSummary}
          </div>
        ) : (
          <Button
            variant="ai"
            size="sm"
            className="w-full"
            disabled={isSummarizing}
            onClick={handleGenerateSummary}
          >
            {isSummarizing ? "Generating Summary..." : "Summarize Conversation"}
          </Button>
        )}
      </div>

      {/* Group Members List (if group) */}
      {selectedGroup && (
        <div className="p-4 border-b border-slate-800/60">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            <span>Members ({selectedGroup.members?.length || 0})</span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {selectedGroup.members?.map((m) => (
              <div key={m._id} className="flex items-center gap-2.5">
                <Avatar src={m.profilePic} name={m.fullName} size="xs" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-slate-200 truncate">
                    {m.fullName}
                  </div>
                </div>
                {selectedGroup.admin?._id === m._id && (
                  <Badge variant="primary" className="text-[10px] py-0">Admin</Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shared Media Gallery */}
      <div className="p-4 border-b border-slate-800/60">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          <div className="flex items-center gap-1.5">
            <ImageIcon className="size-3.5" />
            <span>Shared Media ({mediaItems.length})</span>
          </div>
        </div>

        {mediaItems.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {mediaItems.slice(0, 6).map((m) => (
              <a
                key={m._id}
                href={m.image}
                target="_blank"
                rel="noreferrer"
                className="aspect-square rounded-lg overflow-hidden border border-slate-800 hover:opacity-80 transition-opacity"
              >
                <img src={m.image} alt="Media" className="size-full object-cover" />
              </a>
            ))}
          </div>
        ) : (
          <div className="text-xs text-slate-500 py-2 text-center">No media shared yet</div>
        )}
      </div>

      {/* Pinned Messages */}
      <div className="p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          <div className="flex items-center gap-1.5">
            <Pin className="size-3.5" />
            <span>Pinned Messages ({pinnedItems.length})</span>
          </div>
        </div>

        {pinnedItems.length > 0 ? (
          <div className="space-y-2">
            {pinnedItems.map((p) => (
              <div
                key={p._id}
                className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300"
              >
                <div className="font-medium text-indigo-400 text-[11px] mb-0.5">
                  {p.senderId?.fullName || "User"}
                </div>
                <div className="line-clamp-2">{p.text}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-slate-500 py-2 text-center">No pinned messages</div>
        )}
      </div>
    </aside>
  );
};
