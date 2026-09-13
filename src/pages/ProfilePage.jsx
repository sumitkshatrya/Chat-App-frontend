import React, { useState, useEffect } from "react";
import {
  User,
  ShieldCheck,
  MapPin,
  Globe,
  Calendar,
  MessageSquare,
  UserPlus,
  UserCheck,
  MoreHorizontal,
  Share2,
  Bookmark,
  Camera,
  Film,
  Clock,
  Image as ImageIcon,
  Grid,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { axiosInstance } from "../lib/axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const { authUser, updateProfile } = useAuthStore();
  const { setSelectedUser } = useChatStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("posts");
  const [userPosts, setUserPosts] = useState([]);
  const [userReels, setUserReels] = useState([]);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState(authUser?.bio || "");

  useEffect(() => {
    if (authUser?._id) {
      axiosInstance
        .get(`/posts/user/${authUser._id}`)
        .then((res) => setUserPosts(res.data))
        .catch(() => {});

      axiosInstance
        .get("/reels")
        .then((res) => {
          setUserReels(res.data.filter((r) => r.author?._id === authUser._id));
        })
        .catch(() => {});
    }
  }, [authUser]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      await updateProfile({ profilePic: reader.result });
      toast.success("Profile picture updated!");
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBio = async () => {
    await updateProfile({ bio: bioInput });
    setIsEditingBio(false);
    toast.success("Bio updated!");
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Profile link copied to clipboard!");
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto custom-scrollbar">
      <div className="max-w-4xl mx-auto w-full p-4 lg:p-8 space-y-6">
        {/* Profile Banner & Header Card */}
        <div className="relative rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
          {/* Cover Photo */}
          <div className="h-44 bg-gradient-to-r from-indigo-900 via-purple-950 to-slate-900 relative">
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={handleCopyLink}
                className="p-2 rounded-xl bg-slate-950/60 backdrop-blur-md text-slate-200 hover:bg-slate-950 transition-colors cursor-pointer"
                title="Share Profile"
              >
                <Share2 className="size-4" />
              </button>
            </div>
          </div>

          {/* Profile Header Details */}
          <div className="px-6 lg:px-8 pb-6 relative">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 mb-4">
              <div className="relative inline-block">
                <Avatar
                  src={authUser?.profilePic}
                  name={authUser?.fullName}
                  size="xl"
                  className="ring-4 ring-slate-900 size-28 shadow-2xl"
                />
                <label className="absolute bottom-1 right-1 p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-lg transition-transform hover:scale-110">
                  <Camera className="size-4" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setIsEditingBio(!isEditingBio)}>
                  Edit Profile Bio
                </Button>
                <Button variant="ai" size="sm" onClick={() => navigate("/creator")}>
                  Creator Studio
                </Button>
              </div>
            </div>

            {/* Name & Username */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-100">{authUser?.fullName}</h1>
                <ShieldCheck className="size-5 text-indigo-400" />
                <Badge variant="primary">{authUser?.accountType || "Personal"}</Badge>
              </div>
              <div className="text-sm text-slate-400 font-medium">@{authUser?.username || "user"}</div>
            </div>

            {/* Bio & Details */}
            {isEditingBio ? (
              <div className="mt-3 space-y-2 max-w-xl">
                <textarea
                  rows={2}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none"
                />
                <div className="flex gap-2">
                  <Button variant="primary" size="xs" onClick={handleSaveBio}>
                    Save Bio
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => setIsEditingBio(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-xs lg:text-sm text-slate-300 mt-3 leading-relaxed max-w-2xl">
                {authUser?.bio}
              </p>
            )}

            {/* Meta Tags */}
            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <Calendar className="size-3.5 text-indigo-400" />
                <span>Joined {new Date(authUser?.createdAt || Date.now()).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Globe className="size-3.5 text-purple-400" />
                <span>NEXUS Connected</span>
              </div>
            </div>

            {/* User Stats Bar */}
            <div className="grid grid-cols-4 gap-2 mt-6 pt-4 border-t border-slate-800/80 text-center">
              <div>
                <div className="text-lg font-extrabold text-slate-100">{userPosts.length}</div>
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Posts</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-slate-100">{userReels.length}</div>
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Reels</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-slate-100">128</div>
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Friends</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-slate-100">452</div>
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Followers</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Content Navigation */}
        <div className="flex border-b border-slate-800">
          {[
            { id: "posts", label: "Posts", icon: Grid },
            { id: "reels", label: "Reels", icon: Film },
            { id: "media", label: "Media", icon: ImageIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="size-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Display */}
        {activeTab === "posts" && (
          <div className="space-y-4">
            {userPosts.map((post) => (
              <div key={post._id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-xs text-slate-400">
                  {new Date(post.createdAt).toLocaleDateString()}
                </div>
                <p className="text-sm text-slate-200">{post.content}</p>
              </div>
            ))}
            {userPosts.length === 0 && (
              <div className="py-12 text-center text-slate-500 text-sm">No published posts yet.</div>
            )}
          </div>
        )}

        {activeTab === "reels" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {userReels.map((reel) => (
              <div key={reel._id} className="h-56 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 relative">
                <video src={reel.videoUrl} className="size-full object-cover" />
                <div className="absolute bottom-2 left-2 text-xs font-bold text-white bg-slate-950/80 px-2 py-1 rounded-lg">
                  {reel.views || 0} views
                </div>
              </div>
            ))}
            {userReels.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-500 text-sm">No uploaded reels yet.</div>
            )}
          </div>
        )}

        {activeTab === "media" && (
          <div className="py-12 text-center text-slate-500 text-sm bg-slate-900/50 rounded-2xl border border-slate-800">
            No media attachments uploaded yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
