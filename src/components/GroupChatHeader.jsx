import React, { useState } from "react";
import { X, Users, BarChart3 } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { PollCreateModal } from "./polls/PollCreateModal";

const GroupChatHeader = () => {
  const { selectedGroup, setSelectedGroup } = useChatStore();
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);

  if (!selectedGroup) return null;

  return (
    <>
      <div className="p-3 lg:p-4 bg-slate-900 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0 border border-indigo-500/30">
            <Users className="size-5" />
          </div>

          <div>
            <h3 className="font-bold text-slate-100 text-sm sm:text-base">
              {selectedGroup.name}
            </h3>
            <p className="text-xs text-slate-400">
              {selectedGroup.members?.length || 0} workspace members
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setIsPollModalOpen(true)}
            className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
            title="Create Poll"
          >
            <BarChart3 className="size-4" />
            <span className="hidden sm:inline">Poll</span>
          </button>

          <button
            onClick={() => setSelectedGroup(null)}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Close Group"
          >
            <X className="size-5" />
          </button>
        </div>
      </div>

      <PollCreateModal isOpen={isPollModalOpen} onClose={() => setIsPollModalOpen(false)} />
    </>
  );
};

export default GroupChatHeader;