import React, { useState } from "react";
import { ShieldCheck, Lock, Eye, Bell, UserX, Trash2 } from "lucide-react";
import { Button } from "../components/ui/Button";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";

const PrivacyCenter = () => {
  const { authUser } = useAuthStore();
  const [whoCanMessage, setWhoCanMessage] = useState("everyone");
  const [whoCanFollow, setWhoCanFollow] = useState("everyone");

  const handleSave = () => {
    toast.success("Privacy preferences updated!");
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-6">
      <div className="max-w-3xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Privacy & Security Center</h1>
              <p className="text-xs text-slate-400">
                Manage who can see your content, contact you, and handle active security sessions.
              </p>
            </div>
          </div>
        </div>

        {/* Account Privacy Card */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Lock className="size-4 text-indigo-400" /> Account Visibility & Direct Messages
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">Who can message me</div>
                <div className="text-slate-400">Control incoming direct message requests</div>
              </div>
              <select
                value={whoCanMessage}
                onChange={(e) => setWhoCanMessage(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
              >
                <option value="everyone">Everyone</option>
                <option value="friends">Friends Only</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">Who can follow my profile</div>
                <div className="text-slate-400">Require approval for new followers</div>
              </div>
              <select
                value={whoCanFollow}
                onChange={(e) => setWhoCanFollow(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
              >
                <option value="everyone">Everyone</option>
                <option value="approval">Requires Approval</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <Button variant="primary" size="sm" onClick={handleSave}>
              Save Privacy Settings
            </Button>
          </div>
        </div>

        {/* Sessions & Safety */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <UserX className="size-4 text-rose-400" /> Active Sessions & Account Actions
          </h3>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs">
            <div>
              <div className="font-semibold text-slate-200">Current Web Session</div>
              <div className="text-slate-500">Active • Chrome on Windows</div>
            </div>
            <span className="text-emerald-400 font-semibold">Active Now</span>
          </div>

          <div className="pt-2">
            <Button variant="danger" size="sm" onClick={() => toast.error("Account deletion requires email confirmation.")}>
              <Trash2 className="size-3.5" /> Request Account Deletion
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyCenter;

