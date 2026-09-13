import React, { useState } from "react";
import { BarChart3, Check } from "lucide-react";
import { axiosInstance } from "../../lib/axios";
import { useAuthStore } from "../../store/useAuthStore";
import toast from "react-hot-toast";

export const PollCard = ({ poll }) => {
  const { authUser } = useAuthStore();
  const [currentPoll, setCurrentPoll] = useState(poll);
  const [isVoting, setIsVoting] = useState(false);

  if (!currentPoll) return null;

  // Calculate total votes across all options
  const totalVotes = currentPoll.options.reduce((sum, opt) => sum + (opt.votes?.length || 0), 0);

  const handleVote = async (optionIndex) => {
    setIsVoting(true);
    try {
      const res = await axiosInstance.post(`/polls/${currentPoll._id}/vote`, { optionIndex });
      setCurrentPoll(res.data);
    } catch (error) {
      toast.error("Failed to submit vote");
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 w-full max-w-sm">
      <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold">
        <BarChart3 className="size-4" />
        <span>Live Poll ({totalVotes} votes)</span>
      </div>

      <h4 className="font-bold text-slate-100 text-sm">{currentPoll.question}</h4>

      <div className="space-y-2">
        {currentPoll.options.map((opt, idx) => {
          const voteCount = opt.votes?.length || 0;
          const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const hasVoted = opt.votes?.includes(authUser?._id);

          return (
            <button
              key={idx}
              disabled={isVoting}
              onClick={() => handleVote(idx)}
              className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all relative overflow-hidden cursor-pointer ${
                hasVoted
                  ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-200"
                  : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700"
              }`}
            >
              {/* Animated Progress Bar Fill */}
              <div
                className="absolute top-0 bottom-0 left-0 bg-indigo-500/15 transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2 font-medium">
                  {hasVoted && <Check className="size-3.5 text-indigo-400 shrink-0" />}
                  <span>{opt.text}</span>
                </div>
                <span className="font-semibold text-[11px] text-slate-400">{percentage}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

