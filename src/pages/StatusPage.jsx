import React, { useState, useEffect } from "react";
import { Plus, Camera, Sparkles, Clock, Eye } from "lucide-react";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "../store/useAuthStore";
import { Avatar } from "../components/ui/Avatar";
import { Button } from "../components/ui/Button";
import { StatusComposerModal } from "../components/status/StatusComposerModal";
import { StatusViewerModal } from "../components/status/StatusViewerModal";

const StatusPage = () => {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [selectedStatusGroup, setSelectedStatusGroup] = useState(null);
  const { authUser } = useAuthStore();

  const fetchStatuses = async () => {
    try {
      const res = await axiosInstance.get("/status");
      setStatuses(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatuses();
  }, []);

  // Group statuses by user
  const statusGroupsMap = {};
  statuses.forEach((s) => {
    const uId = s.user?._id;
    if (!uId) return;
    if (!statusGroupsMap[uId]) {
      statusGroupsMap[uId] = {
        user: s.user,
        statuses: [],
      };
    }
    statusGroupsMap[uId].statuses.push(s);
  });

  const statusGroups = Object.values(statusGroupsMap);
  const myStatusGroup = statusGroups.find((g) => g.user._id === authUser._id);
  const friendsStatusGroups = statusGroups.filter((g) => g.user._id !== authUser._id);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Clock className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">24-Hour Status Updates</h1>
              <p className="text-xs text-slate-400">
                Share text, photo, and video status stories that automatically expire after 24 hours.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => setIsComposerOpen(true)}
          >
            Post Status
          </Button>
        </div>

        {/* Stories Horizontal Tray */}
        <div className="flex items-center gap-4 overflow-x-auto pb-4 custom-scrollbar">
          {/* Post Your Status Card */}
          <div
            onClick={() => {
              if (myStatusGroup) setSelectedStatusGroup(myStatusGroup);
              else setIsComposerOpen(true);
            }}
            className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group"
          >
            <div className="relative">
              <Avatar
                src={authUser?.profilePic}
                name={authUser?.fullName}
                size="lg"
                className="ring-2 ring-indigo-500/50 group-hover:scale-105 transition-transform"
              />
              <div className="absolute bottom-0 right-0 p-1 rounded-full bg-indigo-600 text-white border-2 border-slate-950">
                <Plus className="size-3" />
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-200">
              {myStatusGroup ? "Your Status" : "Add Status"}
            </span>
          </div>

          {/* Friends Status Avatars */}
          {friendsStatusGroups.map((group) => (
            <div
              key={group.user._id}
              onClick={() => setSelectedStatusGroup(group)}
              className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group"
            >
              <div className="p-0.5 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 group-hover:scale-105 transition-transform">
                <Avatar src={group.user.profilePic} name={group.user.fullName} size="lg" />
              </div>
              <span className="text-xs font-medium text-slate-300 truncate max-w-[70px]">
                {group.user.fullName?.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>

        {/* Recent Status Updates Feed */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Recent Status Stories
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {statusGroups.map((group) => {
              const latestStatus = group.statuses[0];
              return (
                <div
                  key={group.user._id}
                  onClick={() => setSelectedStatusGroup(group)}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 hover:border-slate-700 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={group.user.profilePic} name={group.user.fullName} size="md" />
                    <div>
                      <div className="text-sm font-semibold text-slate-200">
                        {group.user.fullName}
                      </div>
                      <div className="text-xs text-slate-400">
                        {group.statuses.length} status {group.statuses.length === 1 ? "story" : "stories"}
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] text-indigo-400 font-semibold">View →</span>
                </div>
              );
            })}

            {statusGroups.length === 0 && !loading && (
              <div className="col-span-full py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
                <Clock className="size-10 text-slate-600 mx-auto mb-3" />
                <div>No active status updates.</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <StatusComposerModal
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        onCreated={fetchStatuses}
      />

      <StatusViewerModal
        isOpen={!!selectedStatusGroup}
        onClose={() => setSelectedStatusGroup(null)}
        userStatusGroup={selectedStatusGroup}
        onDeleted={fetchStatuses}
      />
    </div>
  );
};

export default StatusPage;

