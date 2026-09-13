import React, { useState } from "react";
import {
  Inbox,
  MessageSquare,
  Users,
  Sparkles,
  Bookmark,
  Bell,
  Settings,
  Search,
  Plus,
  LogOut,
  ChevronDown,
  CheckSquare,
  Folder,
  Compass,
  Film,
  Clock,
  UserPlus,
  Check,
} from "lucide-react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { useChatStore } from "../../store/useChatStore";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import GroupCreateModal from "../GroupCreateModal";

export const LeftSidebar = ({ onOpenCommandPalette }) => {
  const { authUser, logout, userStatus, setPresenceStatus, presenceMap } = useAuthStore();
  const { users, groups, selectedUser, selectedGroup, setSelectedUser, setSelectedGroup } =
    useChatStore();
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSelectUser = (u) => {
    setSelectedUser(u);
    if (location.pathname !== "/") navigate("/");
  };

  const handleSelectGroup = (g) => {
    setSelectedGroup(g);
    if (location.pathname !== "/") navigate("/");
  };

  const statuses = [
    { key: "online", label: "Online", color: "bg-emerald-500" },
    { key: "away", label: "Away", color: "bg-amber-500" },
    { key: "dnd", label: "Do Not Disturb", color: "bg-rose-500" },
  ];

  return (
    <aside className="w-full lg:w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-full shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-bold">
            <Sparkles className="size-5" />
          </div>
          <div>
            <div className="font-bold text-slate-100 text-sm tracking-tight flex items-center gap-1.5">
              NEXUS CONNECT <Badge variant="ai" className="text-[10px] px-1.5 py-0">v3.0</Badge>
            </div>
            <div className="text-xs text-slate-400 font-medium">Social Workspace</div>
          </div>
        </div>
      </div>

      {/* Global Search Trigger */}
      <div className="p-3 border-b border-slate-800/60">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3 py-2 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/80 rounded-xl text-slate-400 hover:text-slate-200 text-xs transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Search className="size-4 text-slate-400" />
            <span>Search workspace...</span>
          </div>
          <kbd className="hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-900 border border-slate-700/80 rounded">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Navigation Bar */}
      <div className="px-3 py-2 border-b border-slate-800/60 space-y-0.5 max-h-60 overflow-y-auto custom-scrollbar">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive && !selectedUser && !selectedGroup
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
          onClick={() => {
            setSelectedUser(null);
            setSelectedGroup(null);
          }}
        >
          <div className="flex items-center gap-2.5">
            <Inbox className="size-4" />
            <span>Inbox Dashboard</span>
          </div>
        </NavLink>

        <NavLink
          to="/feed"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <MessageSquare className="size-4 text-indigo-400" />
            <span>Social Feed & Posts</span>
          </div>
        </NavLink>

        <NavLink
          to="/discover"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-purple-600/15 text-purple-300 border border-purple-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Compass className="size-4 text-purple-400" />
            <span>Discover & Trending</span>
          </div>
        </NavLink>

        <NavLink
          to="/communities"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Users className="size-4 text-indigo-400" />
            <span>Spaces & Communities</span>
          </div>
        </NavLink>

        <NavLink
          to="/reels"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-pink-600/15 text-pink-300 border border-pink-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Film className="size-4 text-pink-400" />
            <span>Reels (Shorts)</span>
          </div>
        </NavLink>

        <NavLink
          to="/status"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Clock className="size-4" />
            <span>24h Status Stories</span>
          </div>
        </NavLink>

        <NavLink
          to="/friends"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <UserPlus className="size-4" />
            <span>Friends</span>
          </div>
        </NavLink>

        <NavLink
          to="/ai"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-purple-600/15 text-purple-300 border border-purple-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="size-4 text-purple-400" />
            <span>AI Assistant</span>
          </div>
          <Badge variant="ai" className="text-[10px]">AI</Badge>
        </NavLink>

        <NavLink
          to="/creator"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="size-4 text-indigo-400" />
            <span>Creator Studio</span>
          </div>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Avatar src={authUser?.profilePic} name={authUser?.fullName} size="xs" />
            <span>User Profile</span>
          </div>
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <CheckSquare className="size-4" />
            <span>Deliverables & Tasks</span>
          </div>
        </NavLink>

        <NavLink
          to="/files"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Folder className="size-4" />
            <span>File Workspace</span>
          </div>
        </NavLink>

        <NavLink
          to="/saved"
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          <div className="flex items-center gap-2.5">
            <Bookmark className="size-4" />
            <span>Saved Messages</span>
          </div>
        </NavLink>
      </div>

      {/* Conversations Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4 custom-scrollbar">
        {/* Direct Messages Section */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <span>Direct Messages</span>
            <span className="text-[11px] text-slate-500">{users.length}</span>
          </div>

          <div className="space-y-0.5">
            {users.map((u) => {
              const uPresence = presenceMap[u._id] || (u.status === "online" ? "online" : "offline");
              const isSelected = selectedUser?._id === u._id;
              return (
                <button
                  key={u._id}
                  onClick={() => handleSelectUser(u)}
                  className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all text-left cursor-pointer ${
                    isSelected
                      ? "bg-slate-800 text-slate-100 border border-slate-700/80 shadow-sm"
                      : "text-slate-300 hover:bg-slate-800/50 hover:text-slate-200"
                  }`}
                >
                  <Avatar
                    src={u.profilePic}
                    name={u.fullName}
                    status={uPresence}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{u.fullName}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {uPresence === "online"
                        ? "Online"
                        : uPresence === "away"
                        ? "Away"
                        : uPresence === "dnd"
                        ? "Do Not Disturb"
                        : "Offline"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Groups Section */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <span>Groups / Spaces</span>
            <button
              onClick={() => setIsCreateGroupOpen(true)}
              className="p-1 hover:bg-slate-800 text-slate-400 hover:text-indigo-400 rounded-md transition-colors cursor-pointer"
              title="Create group"
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          <div className="space-y-0.5">
            {groups.map((g) => {
              const isSelected = selectedGroup?._id === g._id;
              return (
                <button
                  key={g._id}
                  onClick={() => handleSelectGroup(g)}
                  className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all text-left cursor-pointer ${
                    isSelected
                      ? "bg-slate-800 text-slate-100 border border-slate-700/80 shadow-sm"
                      : "text-slate-300 hover:bg-slate-800/50 hover:text-slate-200"
                  }`}
                >
                  <div className="size-8 rounded-full bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0 border border-indigo-500/20">
                    <Users className="size-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{g.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {g.members?.length || 0} members
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-slate-800/80 relative">
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar
              src={authUser?.profilePic}
              name={authUser?.fullName}
              status={userStatus}
              size="sm"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-200 truncate">
                {authUser?.fullName}
              </div>
              <button
                onClick={() => setIsStatusMenuOpen(!isStatusMenuOpen)}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <span className="capitalize">{userStatus}</span>
                <ChevronDown className="size-3" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <NavLink
              to="/settings"
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Settings"
            >
              <Settings className="size-4" />
            </NavLink>
            <button
              onClick={logout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>

        {/* Status Dropdown Menu */}
        {isStatusMenuOpen && (
          <div className="absolute bottom-16 left-3 right-3 bg-slate-900 border border-slate-800 rounded-xl p-1.5 shadow-xl z-30 animate-fade-in space-y-0.5">
            <div className="text-[10px] font-semibold text-slate-400 px-2 py-1 uppercase tracking-wider">
              Set Availability
            </div>
            {statuses.map((s) => (
              <button
                key={s.key}
                onClick={() => {
                  setPresenceStatus(s.key);
                  setIsStatusMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-xs text-slate-200 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${s.color}`} />
                  <span>{s.label}</span>
                </div>
                {userStatus === s.key && <Check className="size-3 text-indigo-400" />}
              </button>
            ))}
          </div>
        )}
      </div>

      <GroupCreateModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
      />
    </aside>
  );
};
