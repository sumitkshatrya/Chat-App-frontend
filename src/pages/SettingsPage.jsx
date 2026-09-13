import React, { useState } from "react";
import {
  User,
  Palette,
  Bell,
  Shield,
  Sparkles,
  Keyboard,
  Camera,
  Check,
  Save,
  Moon,
  Sun,
  Laptop,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import toast from "react-hot-toast";

const DAISY_THEMES = [
  "dark",
  "light",
  "synthwave",
  "cyberpunk",
  "valentine",
  "halloween",
  "forest",
  "aqua",
  "lofi",
  "pastel",
  "fantasy",
  "black",
  "luxury",
  "dracula",
  "night",
  "coffee",
  "dim",
  "nord",
  "sunset",
];

const SettingsPage = () => {
  const { authUser, updateProfile, isUpdatingProfile } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  const [activeTab, setActiveTab] = useState("profile");

  // Profile Form State
  const [fullName, setFullName] = useState(authUser?.fullName || "");
  const [bio, setBio] = useState(authUser?.bio || "");
  const [username, setUsername] = useState(authUser?.username || "");
  const [profilePic, setProfilePic] = useState(authUser?.profilePic || "");

  // Notification State
  const [notifs, setNotifs] = useState({
    emailAlerts: authUser?.notificationSettings?.emailAlerts ?? true,
    soundEnabled: authUser?.notificationSettings?.soundEnabled ?? true,
    desktopNotifs: authUser?.notificationSettings?.desktopNotifs ?? true,
  });

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => setProfilePic(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile({
      fullName,
      bio,
      username,
      profilePic,
    });
  };

  const handleSaveNotifications = async () => {
    await updateProfile({
      notificationSettings: notifs,
    });
  };

  const tabs = [
    { key: "profile", label: "Profile", icon: User },
    { key: "appearance", label: "Appearance", icon: Palette },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "privacy", label: "Privacy & Security", icon: Shield },
    { key: "ai", label: "AI Preferences", icon: Sparkles },
    { key: "shortcuts", label: "Shortcuts", icon: Keyboard },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold text-slate-100">Platform Settings</h1>
          <p className="text-xs text-slate-400 mt-1">
            Customize your user profile, app appearance, AI model preferences, and workspace configuration.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-800 pb-2 custom-scrollbar">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <Icon className="size-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-xl">
          {/* PROFILE TAB */}
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="space-y-6 max-w-2xl">
              <div className="flex items-center gap-6 pb-6 border-b border-slate-800">
                <div className="relative">
                  <Avatar src={profilePic} name={fullName} size="xl" />
                  <label className="absolute bottom-0 right-0 p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-md transition-colors">
                    <Camera className="size-4" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-base">{fullName || "User Profile"}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{authUser?.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@username"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Bio / Status Message</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <Button type="submit" variant="primary" disabled={isUpdatingProfile} icon={Save}>
                {isUpdatingProfile ? "Saving Profile..." : "Save Profile Changes"}
              </Button>
            </form>
          )}

          {/* APPEARANCE TAB */}
          {activeTab === "appearance" && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-slate-100 text-base mb-1">Theme & Styling Presets</h3>
                <p className="text-xs text-slate-400 mb-4">
                  Select your preferred color theme palette for the application UI.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {DAISY_THEMES.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold capitalize transition-all cursor-pointer ${
                        theme === t
                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-400 shadow-sm"
                          : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <span>{t}</span>
                      {theme === t && <Check className="size-4 text-indigo-400" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === "notifications" && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h3 className="font-bold text-slate-100 text-base mb-1">Notification Preferences</h3>
                <p className="text-xs text-slate-400 mb-4">Manage how and when you receive workspace notifications.</p>
              </div>

              <div className="space-y-4">
                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <div>
                    <div className="text-sm font-semibold text-slate-200">Email Alerts</div>
                    <div className="text-xs text-slate-400">Receive summary emails when offline</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifs.emailAlerts}
                    onChange={(e) => setNotifs({ ...notifs, emailAlerts: e.target.checked })}
                    className="checkbox checkbox-primary"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <div>
                    <div className="text-sm font-semibold text-slate-200">Sound Notifications</div>
                    <div className="text-xs text-slate-400">Play audio chime on incoming messages</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifs.soundEnabled}
                    onChange={(e) => setNotifs({ ...notifs, soundEnabled: e.target.checked })}
                    className="checkbox checkbox-primary"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <div>
                    <div className="text-sm font-semibold text-slate-200">Desktop Push Notifications</div>
                    <div className="text-xs text-slate-400">Show browser push alerts for mentions</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifs.desktopNotifs}
                    onChange={(e) => setNotifs({ ...notifs, desktopNotifs: e.target.checked })}
                    className="checkbox checkbox-primary"
                  />
                </label>
              </div>

              <Button onClick={handleSaveNotifications} variant="primary" icon={Save}>
                Save Preferences
              </Button>
            </div>
          )}

          {/* PRIVACY & SECURITY TAB */}
          {activeTab === "privacy" && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h3 className="font-bold text-slate-100 text-base mb-1">Privacy & Security</h3>
                <p className="text-xs text-slate-400 mb-4">Manage session security and end-to-end transport data rules.</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <Shield className="size-4 text-emerald-400" />
                  <span>Session Encryption Active</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your session is authenticated via HTTP-only JWT token cookies. Sockets and API calls are authorized server-side.
                </p>
              </div>
            </div>
          )}

          {/* AI PREFERENCES TAB */}
          {activeTab === "ai" && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h3 className="font-bold text-slate-100 text-base mb-1">AI Assistant Integration</h3>
                <p className="text-xs text-slate-400 mb-4">
                  Configure LLM credentials and context privacy settings.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-purple-300">
                    <Sparkles className="size-4 text-purple-400" />
                    <span>Gemini / OpenAI Abstraction Layer</span>
                  </div>
                  <Badge variant="ai">Active</Badge>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The AI Service abstraction automatically connects to your specified <code className="text-purple-300">GEMINI_API_KEY</code> or <code className="text-purple-300">OPENAI_API_KEY</code> in your backend <code className="text-purple-300">.env</code>. Smart offline fallbacks remain enabled if keys are omitted.
                </p>
              </div>
            </div>
          )}

          {/* SHORTCUTS TAB */}
          {activeTab === "shortcuts" && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h3 className="font-bold text-slate-100 text-base mb-1">Keyboard Shortcuts</h3>
                <p className="text-xs text-slate-400 mb-4">Accelerate your workspace productivity with key combinations.</p>
              </div>

              <div className="space-y-2">
                {[
                  { keys: "⌘ K or Ctrl + K", desc: "Open global Command Palette & instant search" },
                  { keys: "Enter", desc: "Send message in active composer" },
                  { keys: "Shift + Enter", desc: "Insert new line in composer" },
                  { keys: "ESC", desc: "Close active modal or command overlay" },
                ].map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                    <span className="text-slate-300 font-medium">{s.desc}</span>
                    <kbd className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-indigo-400 font-semibold">{s.keys}</kbd>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
