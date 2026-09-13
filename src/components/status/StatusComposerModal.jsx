import React, { useState } from "react";
import { Camera, Image as ImageIcon, Type, Sparkles } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { axiosInstance } from "../../lib/axios";
import toast from "react-hot-toast";

const COLORS = ["#4f46e5", "#7c3aed", "#ec4899", "#059669", "#d97706", "#dc2626", "#0f172a"];

export const StatusComposerModal = ({ isOpen, onClose, onCreated }) => {
  const [type, setType] = useState("text");
  const [content, setContent] = useState("");
  const [caption, setCaption] = useState("");
  const [bgColor, setBgColor] = useState("#4f46e5");
  const [privacy, setPrivacy] = useState("friends");
  const [isPosting, setIsPosting] = useState(false);

  const handleMediaUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const isVideo = file.type.startsWith("video/");
    setType(isVideo ? "video" : "image");

    const reader = new FileReader();
    reader.onloadend = () => setContent(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCreateStatus = async (e) => {
    e.preventDefault();
    if (!content.trim() && type === "text") {
      toast.error("Please enter some text for your status");
      return;
    }

    setIsPosting(true);
    try {
      await axiosInstance.post("/status", {
        type,
        content: content.trim(),
        caption: caption.trim(),
        backgroundColor: bgColor,
        privacy,
      });

      toast.success("Status posted! (Expires in 24 hours)");
      onClose();
      setContent("");
      setCaption("");
      if (onCreated) onCreated();
    } catch (error) {
      toast.error("Failed to post status");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Post 24-Hour Status Update">
      <form onSubmit={handleCreateStatus} className="space-y-4">
        {/* Type Toggle */}
        <div className="flex gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setType("text");
              setContent("");
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              type === "text" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Type className="size-4" /> Text Status
          </button>

          <label
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              type !== "text" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ImageIcon className="size-4" /> Media / Video
            <input type="file" accept="image/*,video/*" className="hidden" onChange={handleMediaUpload} />
          </label>
        </div>

        {/* Text Mode Preview Canvas */}
        {type === "text" ? (
          <div
            className="h-44 rounded-2xl flex flex-col items-center justify-center p-6 text-center text-white font-bold text-base shadow-inner transition-colors relative"
            style={{ backgroundColor: bgColor }}
          >
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind?..."
              className="w-full bg-transparent text-white placeholder-white/60 text-center font-bold text-base focus:outline-none resize-none"
            />
          </div>
        ) : (
          <div className="space-y-2">
            {content && (
              <div className="h-44 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                {type === "video" ? (
                  <video src={content} controls className="size-full object-cover" />
                ) : (
                  <img src={content} alt="Status Preview" className="size-full object-cover" />
                )}
              </div>
            )}
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a caption..."
              className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs focus:outline-none"
            />
          </div>
        )}

        {/* Color Palette (for text) */}
        {type === "text" && (
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1.5 uppercase">
              Background Color
            </label>
            <div className="flex items-center gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBgColor(c)}
                  className={`size-7 rounded-full transition-transform cursor-pointer ${
                    bgColor === c ? "scale-125 ring-2 ring-white" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isPosting} className="flex-1">
            {isPosting ? "Posting..." : "Post Status"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

