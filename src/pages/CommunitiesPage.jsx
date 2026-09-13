import React, { useState, useEffect } from "react";
import { Users, Plus, Hash, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { useCommunityStore } from "../store/useCommunityStore";
import toast from "react-hot-toast";

const CommunitiesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Technology");
  const [activeChannel, setActiveChannel] = useState("general");

  const {
    communities,
    activeCommunity,
    fetchCommunities,
    setActiveCommunity,
    createCommunity,
    joinCommunity,
  } = useCommunityStore();

  useEffect(() => {
    fetchCommunities();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createCommunity({ name, description, category });
    setName("");
    setDescription("");
    setIsModalOpen(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-6">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Users className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Spaces & Communities</h1>
              <p className="text-xs text-slate-400">
                Join topic-focused channels, public groups, and interest communities.
              </p>
            </div>
          </div>

          <Button variant="primary" size="md" icon={Plus} onClick={() => setIsModalOpen(true)}>
            Create Space
          </Button>
        </div>

        {/* Communities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Sidebar List */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Your Spaces ({communities.length})
            </h3>
            {communities.map((c) => (
              <div
                key={c._id}
                onClick={() => setActiveCommunity(c)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  activeCommunity?._id === c._id
                    ? "bg-indigo-600/10 border-indigo-500 text-slate-100"
                    : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm">{c.name}</div>
                  <Badge variant="primary">{c.members?.length || 1} Members</Badge>
                </div>
                <p className="text-xs text-slate-400 mt-1 line-clamp-1">{c.description || "Topic community"}</p>
              </div>
            ))}
          </div>

          {/* Active Community Workspace View */}
          <div className="md:col-span-2 p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 flex flex-col">
            {activeCommunity ? (
              <>
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <h2 className="text-lg font-bold text-slate-100">{activeCommunity.name}</h2>
                    <p className="text-xs text-slate-400">{activeCommunity.description}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => joinCommunity(activeCommunity._id)}
                  >
                    Join Space
                  </Button>
                </div>

                {/* Channel List */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Channels
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeCommunity.channels?.map((ch, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveChannel(ch.name)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                          activeChannel === ch.name
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-950 border border-slate-800 text-slate-300 hover:text-white"
                        }`}
                      >
                        <Hash className="size-3.5" /> #{ch.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Channel Chat Canvas Placeholder */}
                <div className="flex-1 min-h-[220px] rounded-2xl bg-slate-950 border border-slate-800/80 p-4 flex flex-col justify-between">
                  <div className="text-xs text-slate-400">
                    Welcome to <span className="font-bold text-indigo-400">#{activeChannel}</span> channel!
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={`Message #${activeChannel}...`}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
                    />
                    <Button variant="primary" size="xs">
                      Send
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-20 text-center text-slate-500 text-sm">Select a community space to view.</div>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Community Space">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Community Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. AI Developers Club"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this community space about?"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none resize-none"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create Community
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CommunitiesPage;

