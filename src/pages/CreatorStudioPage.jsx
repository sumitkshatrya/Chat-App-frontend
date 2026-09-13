import React, { useState, useEffect } from "react";
import { Sparkles, TrendingUp, Eye, Heart, MessageSquare, Share2, Wand2, Video, FileText } from "lucide-react";
import { Button } from "../components/ui/Button";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

const CreatorStudioPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [topic, setTopic] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    axiosInstance
      .get("/creator/analytics")
      .then((res) => setAnalytics(res.data))
      .catch(() => {});
  }, []);

  const handleGenerateAI = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsGenerating(true);
    try {
      const res = await axiosInstance.post("/creator/generate-captions", { topic });
      setAiSuggestions(res.data.output);
      toast.success("AI captions generated!");
    } catch (e) {
      toast.error("AI generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-6">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Creator Studio & AI Content Lab</h1>
              <p className="text-xs text-slate-400">
                Track content performance, audience engagement metrics, and generate AI captions.
              </p>
            </div>
          </div>
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 flex items-center justify-between font-semibold">
              <span>Total Reach & Views</span>
              <Eye className="size-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-extrabold text-slate-100">{analytics?.totalViews || 1420}</div>
            <div className="text-[11px] text-emerald-400 font-semibold">{analytics?.followerGrowthRate || "+18.4%"} this month</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 flex items-center justify-between font-semibold">
              <span>Total Engagements</span>
              <Heart className="size-4 text-rose-400" />
            </div>
            <div className="text-2xl font-extrabold text-slate-100">{analytics?.totalEngagements || 382}</div>
            <div className="text-[11px] text-slate-400">Reactions + Comments</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 flex items-center justify-between font-semibold">
              <span>Published Posts</span>
              <FileText className="size-4 text-purple-400" />
            </div>
            <div className="text-2xl font-extrabold text-slate-100">{analytics?.totalPosts || 12}</div>
            <div className="text-[11px] text-slate-400">Active Social Content</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="text-xs text-slate-400 flex items-center justify-between font-semibold">
              <span>Published Reels</span>
              <Video className="size-4 text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold text-slate-100">{analytics?.totalReels || 4}</div>
            <div className="text-[11px] text-slate-400">Short Video Clips</div>
          </div>
        </div>

        {/* AI Caption & Content Generator */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
            <Wand2 className="size-4" />
            <span>AI Caption & Hashtag Assistant</span>
          </div>

          <form onSubmit={handleGenerateAI} className="space-y-3">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter post topic (e.g. Launching a new open-source React UI framework)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            <Button variant="ai" size="sm" type="submit" disabled={isGenerating}>
              {isGenerating ? "Generating Captions..." : "Generate AI Captions"}
            </Button>
          </form>

          {aiSuggestions && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-indigo-500/30 text-xs text-slate-200 leading-relaxed space-y-2">
              <div className="font-bold text-indigo-400">✨ Generated Suggestions:</div>
              <div className="whitespace-pre-line">{aiSuggestions}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatorStudioPage;

