import React, { useState } from "react";
import { BarChart3, Plus, X } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { axiosInstance } from "../../lib/axios";
import { useChatStore } from "../../store/useChatStore";
import toast from "react-hot-toast";

export const PollCreateModal = ({ isOpen, onClose }) => {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [isCreating, setIsCreating] = useState(false);
  const { selectedGroup, selectedUser } = useChatStore();

  const handleAddOption = () => {
    if (options.length < 6) setOptions([...options, ""]);
  };

  const handleRemoveOption = (index) => {
    if (options.length > 2) setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleCreatePoll = async (e) => {
    e.preventDefault();
    const validOptions = options.map((o) => o.trim()).filter(Boolean);

    if (!question.trim() || validOptions.length < 2) {
      toast.error("Please enter a question and at least 2 valid options");
      return;
    }

    setIsCreating(true);
    try {
      await axiosInstance.post("/polls", {
        question: question.trim(),
        options: validOptions,
        groupId: selectedGroup ? selectedGroup._id : null,
      });

      toast.success("Poll created!");
      onClose();
      setQuestion("");
      setOptions(["", ""]);
    } catch (error) {
      toast.error("Failed to create poll");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Live Group Poll">
      <form onSubmit={handleCreatePoll} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Poll Question</label>
          <input
            type="text"
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. When should we schedule the release?"
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-300">Poll Options</label>
          {options.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                required
                value={opt}
                onChange={(e) => handleOptionChange(idx, e.target.value)}
                placeholder={`Option ${idx + 1}`}
                className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-xs focus:outline-none"
              />
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() => handleRemoveOption(idx)}
                  className="p-2 text-slate-400 hover:text-rose-400 rounded-lg cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          ))}

          {options.length < 6 && (
            <button
              type="button"
              onClick={handleAddOption}
              className="flex items-center gap-1 text-xs text-indigo-400 font-semibold hover:text-indigo-300 cursor-pointer pt-1"
            >
              <Plus className="size-3.5" /> Add Option
            </button>
          )}
        </div>

        <div className="flex gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isCreating} className="flex-1">
            {isCreating ? "Creating..." : "Create Poll"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

