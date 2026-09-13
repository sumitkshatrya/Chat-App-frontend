import React, { useState, useEffect, useRef } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Plus,
  Sparkles,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "../store/useAuthStore";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { ReelUploadModal } from "../components/reels/ReelUploadModal";
import { ReelCommentsDrawer } from "../components/reels/ReelCommentsDrawer";
import toast from "react-hot-toast";

const ReelsPage = () => {
  const [reels, setReels] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const videoRef = useRef(null);
  const { authUser } = useAuthStore();

  const fetchReels = async () => {
    try {
      const res = await axiosInstance.get("/reels");
      setReels(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  const currentReel = reels[currentIndex];

  // Keyboard navigation controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowDown") {
        if (currentIndex < reels.length - 1) setCurrentIndex((prev) => prev + 1);
      } else if (e.key === "ArrowUp") {
        if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (e.key.toLowerCase() === "m") {
        setIsMuted((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, reels.length]);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  }, [isPlaying, currentIndex]);

  const handleLikeReel = async () => {
    if (!currentReel) return;
    try {
      const res = await axiosInstance.post(`/reels/${currentReel._id}/like`);
      const updated = res.data;
      setReels(reels.map((r) => (r._id === updated._id ? updated : r)));
    } catch (e) {
      toast.error("Failed to like reel");
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Reel link copied to clipboard!");
  };

  const hasLiked = currentReel?.likes?.includes(authUser?._id);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden relative">
      {/* Top Floating Controls */}
      <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-800">
          <Sparkles className="size-4 text-purple-400" />
          <span className="text-xs font-bold text-slate-100">NEXUS Reels</span>
        </div>

        <Button
          variant="ai"
          size="sm"
          icon={Plus}
          onClick={() => setIsUploadOpen(true)}
          className="pointer-events-auto shadow-lg"
        >
          Create Reel
        </Button>
      </div>

      {/* Main Reels Vertical Feed Container */}
      <div className="flex-1 flex items-center justify-center relative p-4">
        {currentReel ? (
          <div className="relative w-full max-w-sm h-[82vh] rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl flex items-center justify-center">
            {/* Video Stream */}
            <video
              ref={videoRef}
              src={currentReel.videoUrl}
              loop
              muted={isMuted}
              onClick={() => setIsPlaying(!isPlaying)}
              className="size-full object-cover cursor-pointer"
            />

            {/* Play/Pause Overlay Icon */}
            {!isPlaying && (
              <div
                onClick={() => setIsPlaying(true)}
                className="absolute inset-0 flex items-center justify-center bg-slate-950/30 cursor-pointer"
              >
                <div className="p-4 rounded-full bg-slate-900/80 text-white backdrop-blur-md">
                  <Play className="size-8 fill-white" />
                </div>
              </div>
            )}

            {/* Bottom Caption & Creator Info */}
            <div className="absolute bottom-4 left-4 right-16 z-20 text-white space-y-2 pointer-events-none">
              <div className="flex items-center gap-2 pointer-events-auto">
                <Avatar
                  src={currentReel.creator?.profilePic}
                  name={currentReel.creator?.fullName}
                  size="sm"
                />
                <span className="text-xs font-bold text-white shadow-sm">
                  {currentReel.creator?.fullName}
                </span>
              </div>

              {currentReel.caption && (
                <p className="text-xs text-slate-200 line-clamp-2 drop-shadow-md">
                  {currentReel.caption}
                </p>
              )}

              {currentReel.hashtags?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {currentReel.hashtags.map((tag, idx) => (
                    <span key={idx} className="text-[11px] font-semibold text-purple-300">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right Action Bar Stack */}
            <div className="absolute bottom-6 right-3 z-20 flex flex-col items-center gap-4 text-white">
              {/* Like Button */}
              <button
                onClick={handleLikeReel}
                className="flex flex-col items-center gap-1 cursor-pointer group"
              >
                <div
                  className={`p-3 rounded-full backdrop-blur-md transition-transform group-hover:scale-110 ${
                    hasLiked
                      ? "bg-rose-600/30 text-rose-500 border border-rose-500/50"
                      : "bg-slate-900/70 text-white border border-slate-800"
                  }`}
                >
                  <Heart className={`size-5 ${hasLiked ? "fill-rose-500" : ""}`} />
                </div>
                <span className="text-[11px] font-semibold text-slate-200">
                  {currentReel.likes?.length || 0}
                </span>
              </button>

              {/* Comments Button */}
              <button
                onClick={() => setIsCommentsOpen(true)}
                className="flex flex-col items-center gap-1 cursor-pointer group"
              >
                <div className="p-3 rounded-full bg-slate-900/70 text-white border border-slate-800 backdrop-blur-md group-hover:scale-110 transition-transform">
                  <MessageCircle className="size-5" />
                </div>
                <span className="text-[11px] font-semibold text-slate-200">
                  {currentReel.commentsCount || 0}
                </span>
              </button>

              {/* Share Link */}
              <button
                onClick={handleShare}
                className="p-3 rounded-full bg-slate-900/70 text-white border border-slate-800 backdrop-blur-md cursor-pointer hover:scale-110 transition-transform"
                title="Share Reel"
              >
                <Share2 className="size-5" />
              </button>

              {/* Mute Toggle */}
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-3 rounded-full bg-slate-900/70 text-white border border-slate-800 backdrop-blur-md cursor-pointer hover:scale-110 transition-transform"
              >
                {isMuted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
              </button>
            </div>

            {/* Up / Down Navigation Controls */}
            <div className="absolute top-1/2 -right-12 -translate-y-1/2 hidden lg:flex flex-col gap-2">
              <button
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => prev - 1)}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 disabled:opacity-30 cursor-pointer"
              >
                <ChevronUp className="size-5" />
              </button>
              <button
                disabled={currentIndex === reels.length - 1}
                onClick={() => setCurrentIndex((prev) => prev + 1)}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 disabled:opacity-30 cursor-pointer"
              >
                <ChevronDown className="size-5" />
              </button>
            </div>
          </div>
        ) : (
          !loading && (
            <div className="text-center text-slate-500 py-16">
              <Sparkles className="size-12 text-purple-400 mx-auto mb-3" />
              <div className="text-sm font-semibold">No Reels available in feed yet.</div>
              <Button
                variant="ai"
                size="sm"
                className="mt-4"
                onClick={() => setIsUploadOpen(true)}
              >
                Upload First Reel
              </Button>
            </div>
          )
        )}
      </div>

      <ReelUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onCreated={fetchReels}
      />

      <ReelCommentsDrawer
        isOpen={isCommentsOpen}
        onClose={() => setIsCommentsOpen(false)}
        reelId={currentReel?._id}
      />
    </div>
  );
};

export default ReelsPage;

