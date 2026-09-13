import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const usePostStore = create((set, get) => ({
  posts: [],
  isLoadingPosts: false,
  isCreatingPost: false,

  fetchFeedPosts: async (filter = "all") => {
    set({ isLoadingPosts: true });
    try {
      const res = await axiosInstance.get(`/posts/feed?filter=${filter}`);
      set({ posts: res.data });
    } catch (error) {
      console.error("Error fetching feed posts:", error);
    } finally {
      set({ isLoadingPosts: false });
    }
  },

  createPost: async (postData) => {
    set({ isCreatingPost: true });
    try {
      const res = await axiosInstance.post("/posts", postData);
      set({ posts: [res.data, ...get().posts] });
      toast.success("Post published!");
      return res.data;
    } catch (error) {
      toast.error("Failed to publish post");
    } finally {
      set({ isCreatingPost: false });
    }
  },

  reactToPost: async (postId, type = "like") => {
    try {
      const res = await axiosInstance.post(`/posts/${postId}/react`, { type });
      set({
        posts: get().posts.map((p) => (p._id === postId ? res.data : p)),
      });
    } catch (error) {
      toast.error("Failed to react to post");
    }
  },

  deletePost: async (postId) => {
    try {
      await axiosInstance.delete(`/posts/${postId}`);
      set({ posts: get().posts.filter((p) => p._id !== postId) });
      toast.success("Post deleted");
    } catch (error) {
      toast.error("Failed to delete post");
    }
  },
}));

