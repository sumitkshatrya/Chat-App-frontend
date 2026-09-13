import React, { useState, useEffect } from "react";
import { Bell, CheckCheck, MessageSquare, AtSign, Users, Sparkles } from "lucide-react";
import { axiosInstance } from "../lib/axios";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import toast from "react-hot-toast";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await axiosInstance.get("/notifications");
      setNotifications(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await axiosInstance.patch("/notifications/read-all");
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error("Failed to update notifications");
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Bell className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Notifications Center</h1>
              <p className="text-xs text-slate-400">
                Stay updated on mentions, replies, team group invites, and AI task reports.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            icon={CheckCheck}
          >
            Mark all read
          </Button>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                n.isRead
                  ? "bg-slate-900/60 border-slate-800/80 text-slate-400"
                  : "bg-slate-900 border-indigo-500/30 text-slate-100 shadow-md shadow-indigo-500/5"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Avatar
                  src={n.sender?.profilePic}
                  name={n.sender?.fullName || "System"}
                  size="md"
                />
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-slate-200">{n.title}</span>
                    {!n.isRead && <Badge variant="primary">New</Badge>}
                  </div>
                  <p className="text-xs text-slate-400">{n.message}</p>
                </div>
              </div>
            </div>
          ))}

          {notifications.length === 0 && !loading && (
            <div className="py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
              <Bell className="size-10 text-slate-600 mx-auto mb-3" />
              <div>You're all caught up!</div>
              <div className="text-xs text-slate-600 mt-1">No unread notifications in your inbox.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;

