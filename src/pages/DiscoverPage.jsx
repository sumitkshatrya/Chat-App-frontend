import React, { useState, useEffect } from "react";
import { Compass, Sparkles, Hash, Users, Film, ArrowRight } from "lucide-react";
import { axiosInstance } from "../lib/axios";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";

const DiscoverPage = () => {
  const [data, setData] = useState({
    creators: [],
    recommendedReels: [],
    communities: [],
    trendingHashtags: [],
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDiscover = async () => {
    try {
      const res = await axiosInstance.get("/discover");
      setData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscover();
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-8">
      <div className="max-w-6xl mx-auto w-full space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Compass className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Social Discover & Trending</h1>
              <p className="text-xs text-slate-400">
                Explore trending hashtags, popular creators, recommended reels, and community spaces.
              </p>
            </div>
          </div>
        </div>

        {/* Trending Hashtags Section */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            <Hash className="size-4 text-indigo-400" />
            <span>Trending Hashtags</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {data.trendingHashtags?.map((t, idx) => (
              <div
                key={idx}
                onClick={() => navigate("/reels")}
                className="px-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 flex items-center gap-2 cursor-pointer transition-all"
              >
                <span className="text-xs font-bold text-purple-300">#{t.tag}</span>
                <Badge variant="primary" className="text-[10px]">
                  {t.count} reels
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Creators Section */}
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            <Users className="size-4 text-indigo-400" />
            <span>Popular Workspace Creators</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.creators?.map((c) => (
              <div
                key={c._id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 hover:border-slate-700 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={c.profilePic} name={c.fullName} size="md" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-200 truncate">{c.fullName}</div>
                    <div className="text-xs text-slate-400 truncate">{c.bio || c.email}</div>
                  </div>
                </div>

                <Button variant="outline" size="xs" onClick={() => navigate("/friends")}>
                  Connect
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Reels Preview Grid */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            <div className="flex items-center gap-2">
              <Film className="size-4 text-purple-400" />
              <span>Recommended Video Reels</span>
            </div>
            <button
              onClick={() => navigate("/reels")}
              className="text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Watch All <ArrowRight className="size-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {data.recommendedReels?.map((r) => (
              <div
                key={r._id}
                onClick={() => navigate("/reels")}
                className="aspect-[3/4] rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden relative group cursor-pointer"
              >
                {r.videoUrl ? (
                  <video src={r.videoUrl} className="size-full object-cover" />
                ) : (
                  <div className="size-full bg-gradient-to-tr from-indigo-900 to-purple-950 flex items-center justify-center">
                    <Film className="size-8 text-purple-400" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent p-3 flex flex-col justify-between">
                  <Badge variant="ai" className="self-start text-[10px]">
                    Reel
                  </Badge>
                  <div className="text-xs font-semibold text-white truncate">{r.caption || "Reel Clip"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscoverPage;

