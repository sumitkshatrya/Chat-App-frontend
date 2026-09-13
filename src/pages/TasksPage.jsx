import React, { useState, useEffect } from "react";
import { CheckSquare, Plus, Clock, User, Sparkles, Trash2, CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { axiosInstance } from "../lib/axios";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Modal } from "../components/ui/Modal";
import toast from "react-hot-toast";

const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New task form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");

  const fetchTasks = async () => {
    try {
      const res = await axiosInstance.get("/tasks");
      setTasks(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await axiosInstance.post("/tasks", {
        title: title.trim(),
        description: description.trim(),
        priority,
      });

      setTasks([res.data, ...tasks]);
      toast.success("Task created successfully!");
      setIsCreateModalOpen(false);
      setTitle("");
      setDescription("");
    } catch (error) {
      toast.error("Failed to create task");
    }
  };

  const handleToggleStatus = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === "done" ? "todo" : "done";
    try {
      const res = await axiosInstance.put(`/tasks/${taskId}`, { status: nextStatus });
      setTasks(tasks.map((t) => (t._id === taskId ? res.data : t)));
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await axiosInstance.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter((t) => t._id !== taskId));
      toast.success("Task deleted");
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (activeFilter === "todo") return t.status === "todo";
    if (activeFilter === "in_progress") return t.status === "in_progress";
    if (activeFilter === "done") return t.status === "done";
    return true;
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <CheckSquare className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100">Team Deliverables & Tasks</h1>
              <p className="text-xs text-slate-400">
                Manage assigned workspace action items, deliverables, and AI extracted tasks.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => setIsCreateModalOpen(true)}
          >
            Create Task
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          {["all", "todo", "in_progress", "done"].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeFilter === f
                  ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {f.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Tasks List */}
        <div className="space-y-3">
          {filteredTasks.map((t) => (
            <div
              key={t._id}
              className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                t.status === "done"
                  ? "bg-slate-900/40 border-slate-800/60 opacity-65"
                  : "bg-slate-900 border-slate-800"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  onClick={() => handleToggleStatus(t._id, t.status)}
                  className="cursor-pointer text-slate-400 hover:text-indigo-400 transition-colors"
                >
                  {t.status === "done" ? (
                    <CheckCircle2 className="size-5 text-emerald-400" />
                  ) : (
                    <Circle className="size-5" />
                  )}
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        t.status === "done" ? "line-through text-slate-400" : "text-slate-100"
                      }`}
                    >
                      {t.title}
                    </span>
                    <Badge
                      variant={
                        t.priority === "high"
                          ? "danger"
                          : t.priority === "medium"
                          ? "warning"
                          : "secondary"
                      }
                      className="text-[10px] uppercase"
                    >
                      {t.priority}
                    </Badge>
                  </div>
                  {t.description && <p className="text-xs text-slate-400 mt-0.5">{t.description}</p>}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Avatar src={t.assignee?.profilePic} name={t.assignee?.fullName} size="xs" />
                <button
                  onClick={() => handleDeleteTask(t._id)}
                  className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}

          {filteredTasks.length === 0 && !loading && (
            <div className="py-16 text-center text-slate-500 text-sm bg-slate-900/50 rounded-3xl border border-slate-800">
              <CheckSquare className="size-10 text-slate-600 mx-auto mb-3" />
              <div>No tasks found under this filter.</div>
            </div>
          )}
        </div>
      </div>

      {/* Task Creation Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Action Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Task Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deploy production API updates"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide details or context..."
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="flex-1">
              Create Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TasksPage;

