import React, { useState } from "react";
import { Video, Sparkles, Upload } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { axiosInstance } from "../../lib/axios";
import toast from "react-hot-toast";

export const ReelUploadModal = ({ isOpen, onClose, onCreated }) => {
  const [videoUrl, setVideoUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleVideoFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error("Please select a video file (MP4, WebM)");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setVideoUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleUploadReel = async (e) => {
    e.preventDefault();
    if (!videoUrl) {
      toast.error("Please select a video file to upload");
      return;
    }

    setIsUploading(true);
    try {
      const parsedTags = hashtags
        .split(" ")
        .map((t) => t.trim())
        .filter(Boolean);

      await axiosInstance.post("/reels", {
        videoUrl,
        caption: caption.trim(),
        hashtags: parsedTags,
      });

      toast.success("Reel published to workspace feed!");
      onClose();
      setVideoUrl("");
      setCaption("");
      setHashtags("");
      if (onCreated) onCreated();
    } catch (error) {
      toast.error("Failed to upload Reel");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload New Workspace Reel">
      <form onSubmit={handleUploadReel} className="space-y-4">
        {/* Video Selector / Canvas */}
        {videoUrl ? (
          <div className="h-56 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
            <video src={videoUrl} controls className="size-full object-cover" />
          </div>
        ) : (
          <label className="h-44 rounded-2xl border-2 border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-950 flex flex-col items-center justify-center cursor-pointer transition-colors p-6 text-center">
            <Upload className="size-8 text-indigo-400 mb-2" />
            <span className="text-xs font-semibold text-slate-200">Click to Select Video Clip</span>
            <span className="text-[11px] text-slate-500 mt-1">Supports MP4, WebM up to 50MB</span>
            <input type="file" accept="video/*" className="hidden" onChange={handleVideoFile} />
          </label>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Caption</label>
          <textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption for your reel..."
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Hashtags</label>
          <input
            type="text"
            value={hashtags}
            onChange={(e) => setHashtags(e.target.value)}
            placeholder="#coding #ai #demo #tech"
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isUploading || !videoUrl} className="flex-1">
            {isUploading ? "Publishing..." : "Publish Reel"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

