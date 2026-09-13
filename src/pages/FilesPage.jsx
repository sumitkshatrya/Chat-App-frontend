import React, { useState, useEffect } from "react";
import { Folder, FileText, Image as ImageIcon, Volume2, Link as LinkIcon, Download, Search } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { Button } from "../components/ui/Button";

const FilesPage = () => {
  const { messages, groupMessages, getSavedMessages } = useChatStore();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const allMessages = [...messages, ...groupMessages];

  // Extract shared images & attachments
  const filesList = [];
  allMessages.forEach((m) => {
    if (m.image) {
      filesList.push({
        id: m._id + "_img",
        name: "Image Attachment",
        type: "image",
        url: m.image,
        date: m.createdAt,
        sender: m.senderId?.fullName || "User",
      });
    }

    if (m.attachments) {
      m.attachments.forEach((att, idx) => {
        filesList.push({
          id: m._id + "_" + idx,
          name: att.fileName || "File Attachment",
          type: att.fileType || "file",
          url: att.url,
          date: m.createdAt,
          sender: m.senderId?.fullName || "User",
        });
      });
    }
  });

  const filteredFiles = filesList.filter((f) => {
    const matchesCategory =
      activeCategory === "all" ||
      (activeCategory === "images" && f.type === "image") ||
      (activeCategory === "audio" && f.type === "audio") ||
      (activeCategory === "documents" && f.type === "file");

    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Folder className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Universal File Workspace</h1>
              <p className="text-xs text-slate-400">
                Browse all media, voice notes, and documents shared across workspace conversations.
              </p>
            </div>
          </div>
        </div>

        {/* Filter Categories & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 border-b sm:border-b-0 border-slate-800 pb-2 sm:pb-0">
            {["all", "images", "audio", "documents"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 size-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files by name..."
              className="pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* File Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-3 hover:border-slate-700 transition-all"
            >
              <div className="flex items-start gap-3">
                {file.type === "image" ? (
                  <div className="size-12 rounded-xl overflow-hidden shrink-0 border border-slate-800 bg-slate-950">
                    <img src={file.url} alt={file.name} className="size-full object-cover" />
                  </div>
                ) : file.type === "audio" ? (
                  <div className="size-12 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
                    <Volume2 className="size-6" />
                  </div>
                ) : (
                  <div className="size-12 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 border border-slate-700">
                    <FileText className="size-6" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-200 truncate">{file.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Uploaded by {file.sender}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
                <span className="text-[10px] text-slate-500">
                  {new Date(file.date).toLocaleDateString()}
                </span>
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                >
                  <Download className="size-3.5" /> Open / Download
                </a>
              </div>
            </div>
          ))}
        </div>

        {filteredFiles.length === 0 && (
          <div className="py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
            <Folder className="size-10 text-slate-600 mx-auto mb-3" />
            <div>No shared workspace files found.</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilesPage;

