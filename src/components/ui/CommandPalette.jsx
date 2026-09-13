import React, { useState, useEffect } from "react";
import { Search, Users, MessageSquare, Sparkles, Folder, Settings, X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useChatStore } from "../../store/useChatStore";

export const CommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ users: [], groups: [], messages: [] });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { performGlobalSearch, setSelectedUser, setSelectedGroup } = useChatStore();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else window.dispatchEvent(new CustomEvent("open-command-palette"));
      }
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ users: [], groups: [], messages: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const res = await performGlobalSearch(query);
      if (res) setResults(res);
      setLoading(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [query, performGlobalSearch]);

  if (!isOpen) return null;

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    navigate("/");
    onClose();
  };

  const handleSelectGroup = (group) => {
    setSelectedGroup(group);
    navigate("/");
    onClose();
  };

  const handleNav = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Search Header */}
        <div className="flex items-center px-4 border-b border-slate-800 bg-slate-900/90">
          <Search className="size-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search people, groups, messages..."
            className="w-full px-4 py-4 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none text-base"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-slate-400 bg-slate-800 border border-slate-700 rounded-md">
            ESC
          </kbd>
        </div>

        {/* Quick Links / Search Results */}
        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-4">
          {!query.trim() ? (
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                Quick Navigation
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => handleNav("/ai")}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                      <Sparkles className="size-5" />
                    </div>
                    <div>
                      <div className="font-medium text-slate-200">Ask AI Assistant</div>
                      <div className="text-xs text-slate-400">Summarize, draft replies, or extract tasks</div>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-slate-500" />
                </button>

                <button
                  onClick={() => handleNav("/saved")}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                      <Folder className="size-5" />
                    </div>
                    <div>
                      <div className="font-medium text-slate-200">Saved Messages</div>
                      <div className="text-xs text-slate-400">View bookmarked messages and notes</div>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-slate-500" />
                </button>

                <button
                  onClick={() => handleNav("/settings")}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-800 text-slate-300">
                      <Settings className="size-5" />
                    </div>
                    <div>
                      <div className="font-medium text-slate-200">Settings</div>
                      <div className="text-xs text-slate-400">Manage account, themes & notifications</div>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-slate-500" />
                </button>
              </div>
            </div>
          ) : loading ? (
            <div className="py-8 text-center text-slate-400 text-sm">Searching workspace...</div>
          ) : (
            <div className="space-y-4">
              {/* Users */}
              {results.users?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                    People ({results.users.length})
                  </div>
                  {results.users.map((u) => (
                    <button
                      key={u._id}
                      onClick={() => handleSelectUser(u)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800 text-left transition-colors cursor-pointer"
                    >
                      <img
                        src={u.profilePic || "/avatar.png"}
                        alt={u.fullName}
                        className="size-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-sm font-medium text-slate-200">{u.fullName}</div>
                        <div className="text-xs text-slate-400">{u.email}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Groups */}
              {results.groups?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                    Groups ({results.groups.length})
                  </div>
                  {results.groups.map((g) => (
                    <button
                      key={g._id}
                      onClick={() => handleSelectGroup(g)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-800 text-left transition-colors cursor-pointer"
                    >
                      <div className="size-8 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold">
                        <Users className="size-4" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-200">{g.name}</div>
                        <div className="text-xs text-slate-400">{g.members?.length} members</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Messages */}
              {results.messages?.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                    Messages ({results.messages.length})
                  </div>
                  {results.messages.map((m) => (
                    <div
                      key={m._id}
                      className="p-3 rounded-xl hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-medium text-indigo-400 mb-0.5">
                        {m.senderId?.fullName || "User"}
                      </div>
                      <div className="text-sm text-slate-300 line-clamp-2">{m.text}</div>
                    </div>
                  ))}
                </div>
              )}

              {results.users?.length === 0 &&
                results.groups?.length === 0 &&
                results.messages?.length === 0 && (
                  <div className="py-8 text-center text-slate-500 text-sm">
                    No results found for "{query}"
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
