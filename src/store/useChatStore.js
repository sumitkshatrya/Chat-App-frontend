import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  // State
  messages: [],
  users: [],
  groups: [],
  groupMessages: [],
  savedMessages: [],
  typingUsers: [],
  groupTypingUsers: [],
  selectedUser: null,
  selectedGroup: null,
  replyToMessage: null, // message being replied to
  isTyping: false,
  isUsersLoading: false,
  isGroupsLoading: false,
  isMessagesLoading: false,
  isGroupMessagesLoading: false,
  isAiThinking: false,

  // Users
  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load users");
    } finally {
      set({ isUsersLoading: false });
    }
  },

  // Groups
  getGroups: async () => {
    set({ isGroupsLoading: true });
    try {
      const res = await axiosInstance.get("/groups");
      set({ groups: res.data });
    } catch (error) {
      toast.error("Failed to load groups");
    } finally {
      set({ isGroupsLoading: false });
    }
  },

  // 1-on-1 Messages
  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser, messages, replyToMessage } = get();
    try {
      const payload = {
        ...messageData,
        replyTo: replyToMessage ? replyToMessage._id : null,
      };
      const res = await axiosInstance.post(
        `/messages/send/${selectedUser._id}`,
        payload
      );
      set({ messages: [...messages, res.data], replyToMessage: null });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send message");
    }
  },

  // Group Messages
  getGroupMessages: async (groupId) => {
    set({ isGroupMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/groups/${groupId}/messages`);
      set({ groupMessages: res.data });
    } catch (error) {
      toast.error("Failed to load group messages");
    } finally {
      set({ isGroupMessagesLoading: false });
    }
  },

  sendGroupMessage: async (messageData) => {
    const { selectedGroup, groupMessages, replyToMessage } = get();
    try {
      const payload = {
        ...messageData,
        replyTo: replyToMessage ? replyToMessage._id : null,
      };
      const res = await axiosInstance.post(
        `/groups/${selectedGroup._id}/messages`,
        payload
      );
      set({ groupMessages: [...groupMessages, res.data], replyToMessage: null });
    } catch (error) {
      toast.error("Failed to send group message");
    }
  },

  // Emoji Reaction Toggle
  toggleReaction: async (messageId, emoji) => {
    try {
      const res = await axiosInstance.post(`/messages/${messageId}/reactions`, { emoji });
      const updatedMsg = res.data;

      // Update in messages state
      set((state) => ({
        messages: state.messages.map((m) => (m._id === messageId ? updatedMsg : m)),
        groupMessages: state.groupMessages.map((m) => (m._id === messageId ? updatedMsg : m)),
      }));
    } catch (error) {
      toast.error("Failed to react to message");
    }
  },

  // Edit Message
  editMessage: async (messageId, text) => {
    try {
      const res = await axiosInstance.put(`/messages/${messageId}`, { text });
      const updatedMsg = res.data;

      set((state) => ({
        messages: state.messages.map((m) => (m._id === messageId ? updatedMsg : m)),
        groupMessages: state.groupMessages.map((m) => (m._id === messageId ? updatedMsg : m)),
      }));
      toast.success("Message edited");
    } catch (error) {
      toast.error("Failed to edit message");
    }
  },

  // Delete Message (Soft delete)
  deleteMessage: async (messageId) => {
    try {
      const res = await axiosInstance.delete(`/messages/${messageId}`);
      const updatedMsg = res.data;

      set((state) => ({
        messages: state.messages.map((m) => (m._id === messageId ? updatedMsg : m)),
        groupMessages: state.groupMessages.map((m) => (m._id === messageId ? updatedMsg : m)),
      }));
      toast.success("Message deleted");
    } catch (error) {
      toast.error("Failed to delete message");
    }
  },

  // Pin Message
  togglePinMessage: async (messageId) => {
    try {
      const res = await axiosInstance.post(`/messages/${messageId}/pin`);
      const updatedMsg = res.data;

      set((state) => ({
        messages: state.messages.map((m) => (m._id === messageId ? updatedMsg : m)),
        groupMessages: state.groupMessages.map((m) => (m._id === messageId ? updatedMsg : m)),
      }));
      toast.success(updatedMsg.isPinned ? "Message pinned" : "Message unpinned");
    } catch (error) {
      toast.error("Failed to pin message");
    }
  },

  // Save Message
  toggleSaveMessage: async (messageId) => {
    try {
      const res = await axiosInstance.post(`/messages/${messageId}/save`);
      const updatedMsg = res.data;

      set((state) => ({
        messages: state.messages.map((m) => (m._id === messageId ? updatedMsg : m)),
        groupMessages: state.groupMessages.map((m) => (m._id === messageId ? updatedMsg : m)),
      }));
      toast.success("Saved messages updated");
    } catch (error) {
      toast.error("Failed to save message");
    }
  },

  // Get Saved Messages
  getSavedMessages: async () => {
    try {
      const res = await axiosInstance.get("/auth/saved-messages");
      set({ savedMessages: res.data });
    } catch (error) {
      toast.error("Failed to load saved messages");
    }
  },

  // Socket Subscriptions
  subscribeToMessages: () => {
    const { selectedUser } = get();
    if (!selectedUser) return;
    const socket = useAuthStore.getState().socket;

    socket.on("newMessage", (newMessage) => {
      if (newMessage.senderId === selectedUser._id || newMessage.senderId?._id === selectedUser._id) {
        set({ messages: [...get().messages, newMessage] });
      }
    });

    socket.on("message:reaction", (updatedMessage) => {
      set((state) => ({
        messages: state.messages.map((m) => (m._id === updatedMessage._id ? updatedMessage : m)),
      }));
    });

    socket.on("message:update", (updatedMessage) => {
      set((state) => ({
        messages: state.messages.map((m) => (m._id === updatedMessage._id ? updatedMessage : m)),
      }));
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (socket) {
      socket.off("newMessage");
      socket.off("message:reaction");
      socket.off("message:update");
    }
  },

  subscribeToGroupMessages: () => {
    const { selectedGroup } = get();
    if (!selectedGroup) return;
    const socket = useAuthStore.getState().socket;

    socket.emit("join-group", selectedGroup._id);

    socket.on(`group:${selectedGroup._id}:newMessage`, (newMessage) => {
      set({ groupMessages: [...get().groupMessages, newMessage] });
    });
  },

  unsubscribeFromGroupMessages: () => {
    const { selectedGroup } = get();
    if (!selectedGroup) return;
    const socket = useAuthStore.getState().socket;
    if (socket) {
      socket.emit("leave-group", selectedGroup._id);
      socket.off(`group:${selectedGroup._id}:newMessage`);
    }
  },

  // Typing Emitters & Listeners
  sendTypingIndicator: (receiverId) => {
    const socket = useAuthStore.getState().socket;
    if (socket && receiverId) socket.emit("typing-start", { receiverId });
  },

  stopTypingIndicator: (receiverId) => {
    const socket = useAuthStore.getState().socket;
    if (socket && receiverId) socket.emit("typing-stop", { receiverId });
  },

  subscribeToTyping: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return () => {};

    const addTypingUser = (data) => {
      const uId = data.userId;
      if (uId && !get().typingUsers.includes(uId)) {
        const updated = [...get().typingUsers, uId];
        set({ typingUsers: updated, isTyping: updated.length > 0 });
      }
    };

    const removeTypingUser = (data) => {
      const uId = data.userId;
      if (uId) {
        const updated = get().typingUsers.filter((id) => id !== uId);
        set({ typingUsers: updated, isTyping: updated.length > 0 });
      }
    };

    socket.on("user:typing", addTypingUser);
    socket.on("user:stop-typing", removeTypingUser);

    return () => {
      socket.off("user:typing", addTypingUser);
      socket.off("user:stop-typing", removeTypingUser);
    };
  },

  sendGroupTypingIndicator: (groupId) => {
    const socket = useAuthStore.getState().socket;
    if (socket && groupId) socket.emit("group-typing-start", { groupId });
  },

  stopGroupTypingIndicator: (groupId) => {
    const socket = useAuthStore.getState().socket;
    if (socket && groupId) socket.emit("group-typing-stop", { groupId });
  },

  subscribeToGroupTyping: () => {
    const { selectedGroup } = get();
    if (!selectedGroup) return () => {};

    const socket = useAuthStore.getState().socket;
    if (!socket) return () => {};

    const addGroupTypingUser = (data) => {
      if (data.groupId === selectedGroup._id) {
        set((state) => ({
          groupTypingUsers: [...state.groupTypingUsers, data.userId],
        }));
      }
    };

    const removeGroupTypingUser = (data) => {
      if (data.groupId === selectedGroup._id) {
        set((state) => ({
          groupTypingUsers: state.groupTypingUsers.filter((id) => id !== data.userId),
        }));
      }
    };

    socket.on("group-user-typing", addGroupTypingUser);
    socket.on("group-user-stop-typing", removeGroupTypingUser);

    return () => {
      socket.off("group-user-typing", addGroupTypingUser);
      socket.off("group-user-stop-typing", removeGroupTypingUser);
    };
  },

  // AI Actions
  chatWithAI: async (prompt, conversationContext = []) => {
    set({ isAiThinking: true });
    try {
      const res = await axiosInstance.post("/ai/chat", { prompt, conversationContext });
      return res.data.reply;
    } catch (error) {
      toast.error("AI service error");
      return null;
    } finally {
      set({ isAiThinking: false });
    }
  },

  summarizeCurrentChat: async (messages = []) => {
    set({ isAiThinking: true });
    try {
      const res = await axiosInstance.post("/ai/summarize", { messages });
      return res.data.summary;
    } catch (error) {
      toast.error("Failed to summarize chat");
      return null;
    } finally {
      set({ isAiThinking: false });
    }
  },

  rewriteCurrentText: async (text, tone = "professional") => {
    set({ isAiThinking: true });
    try {
      const res = await axiosInstance.post("/ai/rewrite", { text, tone });
      return res.data.rewritten;
    } catch (error) {
      toast.error("Failed to rewrite text");
      return null;
    } finally {
      set({ isAiThinking: false });
    }
  },

  translateCurrentText: async (text, targetLanguage = "Spanish") => {
    set({ isAiThinking: true });
    try {
      const res = await axiosInstance.post("/ai/translate", { text, targetLanguage });
      return res.data.translation;
    } catch (error) {
      toast.error("Failed to translate text");
      return null;
    } finally {
      set({ isAiThinking: false });
    }
  },

  extractCurrentTasks: async (messages = []) => {
    set({ isAiThinking: true });
    try {
      const res = await axiosInstance.post("/ai/extract-tasks", { messages });
      return res.data.tasks;
    } catch (error) {
      toast.error("Failed to extract tasks");
      return null;
    } finally {
      set({ isAiThinking: false });
    }
  },

  // Global Search
  performGlobalSearch: async (query) => {
    try {
      const res = await axiosInstance.get(`/search?query=${encodeURIComponent(query)}`);
      return res.data;
    } catch (error) {
      console.error("Error in global search:", error);
      return null;
    }
  },

  // Selection Setters
  setSelectedUser: (selectedUser) => set({ selectedUser, selectedGroup: null, replyToMessage: null }),
  setSelectedGroup: (selectedGroup) => set({ selectedGroup, selectedUser: null, replyToMessage: null }),
  setReplyToMessage: (replyToMessage) => set({ replyToMessage }),
}));
