import React, { useEffect } from "react";
import {
  Sparkles,
  MessageSquare,
  Users,
  Bookmark,
  Bell,
  Plus,
  Search,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";
import ChatContainer from "../components/ChatContainer";
import GroupChatContainer from "../components/GroupChatContainer";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";

const HomePage = () => {
  const {
    selectedUser,
    selectedGroup,
    users,
    groups,
    savedMessages,
    getUsers,
    getGroups,
    getSavedMessages,
    setSelectedUser,
    setSelectedGroup,
  } = useChatStore();
  const { authUser, onlineUsers } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    getUsers();
    getGroups();
    getSavedMessages();
  }, [getUsers, getGroups, getSavedMessages]);

  // If a chat is selected, show conversation view
  if (selectedGroup) {
    return <GroupChatContainer />;
  }
  if (selectedUser) {
    return <ChatContainer />;
  }

  // Time-based greeting helper
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-6">
      {/* Welcome Banner */}
      <div className="relative shrink-0 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 p-6 lg:p-8 overflow-hidden shadow-xl min-h-[220px] flex flex-col justify-center">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Sparkles className="size-48 text-indigo-400" />
        </div>

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Sparkles className="size-3.5 text-indigo-400" />
            <span>AI Workspace Dashboard</span>
          </div>

          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-100 tracking-tight leading-snug py-1">
            {getGreeting()}, {authUser?.fullName?.split(" ")[0] || "User"} 👋
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Welcome to your intelligent workspace hub. Here is your overview of active contacts, team spaces, saved items, and real-time AI assistance.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              variant="ai"
              size="md"
              icon={Sparkles}
              onClick={() => navigate("/ai")}
            >
              Ask AI Assistant
            </Button>

            <Button
              variant="outline"
              size="md"
              icon={Search}
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
            >
              Quick Search (⌘K)
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <MessageSquare className="size-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-100">{users.length}</div>
            <div className="text-xs text-slate-400 font-medium">Active Direct Messages</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Users className="size-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-100">{groups.length}</div>
            <div className="text-xs text-slate-400 font-medium">Team Groups / Spaces</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="size-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-100">{onlineUsers.length}</div>
            <div className="text-xs text-slate-400 font-medium">Contacts Online</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Bookmark className="size-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-100">{savedMessages.length}</div>
            <div className="text-xs text-slate-400 font-medium">Saved Bookmarks</div>
          </div>
        </div>
      </div>

      {/* Main Grid Section: Recent Contacts & AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contacts & Groups Hub */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-100">Recent Workspace Contacts</h2>
              <p className="text-xs text-slate-400">Select any contact to launch full conversation timeline</p>
            </div>
            <Badge variant="primary">{users.length} Available</Badge>
          </div>

          <div className="space-y-2 flex-1">
            {users.slice(0, 5).map((u) => (
              <div
                key={u._id}
                onClick={() => setSelectedUser(u)}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:bg-slate-800/80 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    src={u.profilePic}
                    name={u.fullName}
                    status={onlineUsers.includes(u._id) ? "online" : "offline"}
                    size="md"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors">
                      {u.fullName}
                    </div>
                    <div className="text-xs text-slate-400 line-clamp-1">{u.bio || u.email}</div>
                  </div>
                </div>

                <Button variant="ghost" size="xs">
                  Chat <ArrowRight className="size-3" />
                </Button>
              </div>
            ))}

            {users.length === 0 && (
              <div className="py-8 text-center text-slate-500 text-sm">
                No active contacts in workspace yet.
              </div>
            )}
          </div>
        </div>

        {/* AI Smart Assistant Insights Widget */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-purple-400 text-sm font-bold mb-3">
              <Sparkles className="size-4" />
              <span>Smart AI Assistant</span>
            </div>

            <h3 className="text-lg font-bold text-slate-100 mb-2">
              Contextual Intelligence Ready
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Your AI Assistant can instantly summarize long team chats, rewrite messages professionally, translate text, and automatically extract action deliverables.
            </p>

            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-slate-300">
                ✨ "Summarize my active team conversations"
              </div>
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-slate-300">
                ✨ "Help me draft a formal response"
              </div>
              <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-300">
                ✨ "Extract key action deliverables"
              </div>
            </div>
          </div>

          <Button
            variant="ai"
            size="md"
            className="w-full mt-6"
            onClick={() => navigate("/ai")}
          >
            Launch Assistant
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;