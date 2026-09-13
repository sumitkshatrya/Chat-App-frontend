import React, { useState } from "react";
import { Sparkles, Image as ImageIcon, Globe, Lock, Users, X } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { usePostStore } from "../../store/usePostStore";
import toast from "react-hot-toast";

export const PostComposerModal = ({ isOpen, onClose }) => {
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [privacy, setPrivacy] = useState("public");
  const [tags, setTags] = useState("");
  const { createPost, isCreatingPost } = usePostStore();

  const handleMediaUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setMediaUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !mediaUrl) {
      toast.error("Please add text or media to your post");
      return;
    }

    const tagArray = tags
      .split(",")
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean);

    await createPost({
      content,
      media: mediaUrl ? [{ url: mediaUrl, type: "image" }] : [],
      privacy,
      tags: tagArray,
    });

    setContent("");
    setMediaUrl("");
    setTags("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Post">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Audience Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold uppercase">Audience:</span>
          <select
            value={privacy}
            onChange={(e) => setPrivacy(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
          >
            <option value="public">🌐 Public</option>
            <option value="friends">👥 Friends Only</option>
            <option value="close_friends">⭐ Close Friends</option>
            <option value="only_me">🔒 Only Me</option>
          </select>
        </div>

        {/* Content Input */}
        <textarea
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's happening in your workspace?"
          className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 resize-none"
        />

        {/* Media Preview */}
        {mediaUrl && (
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 max-h-56 bg-slate-950 flex items-center justify-center">
            <img src={mediaUrl} alt="Upload preview" className="max-h-56 object-contain" />
            <button
              type="button"
              onClick={() => setMediaUrl("")}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-950/80 text-white hover:bg-rose-600 transition-colors"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Hashtags Input */}
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Hashtags (comma separated: #AI, #React, #Tech)"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
        />

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <label className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-indigo-400 cursor-pointer flex items-center gap-2 text-xs font-semibold">
            <ImageIcon className="size-4" /> Add Media
            <input type="file" accept="image/*" className="hidden" onChange={handleMediaUpload} />
          </label>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isCreatingPost}>
              {isCreatingPost ? "Publishing..." : "Publish Post"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

