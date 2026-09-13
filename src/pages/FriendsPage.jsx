import React, { useState, useEffect } from "react";
import { UserPlus, Users, Check, X, UserCheck, Search, MessageSquare } from "lucide-react";
import { axiosInstance } from "../lib/axios";
import { useChatStore } from "../store/useChatStore";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const FriendsPage = () => {
  const [data, setData] = useState({
    friends: [],
    receivedRequests: [],
    sentRequests: [],
    suggestions: [],
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const { setSelectedUser } = useChatStore();
  const navigate = useNavigate();

  const fetchFriendData = async () => {
    try {
      const res = await axiosInstance.get("/friends");
      setData(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFriendData();
  }, []);

  const handleSendRequest = async (receiverId) => {
    try {
      const res = await axiosInstance.post("/friends/request", { receiverId });
      toast.success("Friend request sent!");
      fetchFriendData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send request");
    }
  };

  const handleRespondRequest = async (requestId, action) => {
    try {
      await axiosInstance.post(`/friends/request/${requestId}/respond`, { action });
      toast.success(action === "accept" ? "Request accepted!" : "Request declined");
      fetchFriendData();
    } catch (error) {
      toast.error("Failed to respond to request");
    }
  };

  const handleStartMessage = (u) => {
    setSelectedUser(u);
    navigate("/");
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Users className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Friends & Connections</h1>
              <p className="text-xs text-slate-400">
                Connect with team members, accept requests, and discover people in your workspace graph.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          {[
            { key: "all", label: `Friends (${data.friends?.length || 0})` },
            { key: "received", label: `Requests (${data.receivedRequests?.length || 0})` },
            { key: "suggestions", label: "People You May Know" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === t.key
                  ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* FRIENDS LIST TAB */}
        {activeTab === "all" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.friends?.map((f) => (
              <div
                key={f._id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 hover:border-slate-700 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={f.profilePic} name={f.fullName} status={f.status} size="md" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-200 truncate">{f.fullName}</div>
                    <div className="text-xs text-slate-400 truncate">{f.email}</div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="xs"
                  icon={MessageSquare}
                  onClick={() => handleStartMessage(f)}
                >
                  Message
                </Button>
              </div>
            ))}

            {data.friends?.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
                <Users className="size-10 text-slate-600 mx-auto mb-3" />
                <div>No friends added yet.</div>
              </div>
            )}
          </div>
        )}

        {/* REQUESTS TAB */}
        {activeTab === "received" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.receivedRequests?.map((r) => (
              <div
                key={r._id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={r.sender?.profilePic} name={r.sender?.fullName} size="md" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-200 truncate">
                      {r.sender?.fullName}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{r.sender?.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="xs"
                    icon={Check}
                    onClick={() => handleRespondRequest(r._id, "accept")}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    icon={X}
                    onClick={() => handleRespondRequest(r._id, "decline")}
                  >
                    Decline
                  </Button>
                </div>
              </div>
            ))}

            {data.receivedRequests?.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
                <UserCheck className="size-10 text-slate-600 mx-auto mb-3" />
                <div>No pending friend requests.</div>
              </div>
            )}
          </div>
        )}

        {/* SUGGESTIONS TAB */}
        {activeTab === "suggestions" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.suggestions?.map((s) => (
              <div
                key={s._id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={s.profilePic} name={s.fullName} size="md" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-200 truncate">{s.fullName}</div>
                    <div className="text-xs text-slate-400 truncate">{s.bio || s.email}</div>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="xs"
                  icon={UserPlus}
                  onClick={() => handleSendRequest(s._id)}
                >
                  Add Friend
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendsPage;
