import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export const useCommunityStore = create((set, get) => ({
  communities: [],
  activeCommunity: null,
  isLoadingCommunities: false,

  fetchCommunities: async () => {
    set({ isLoadingCommunities: true });
    try {
      const res = await axiosInstance.get("/communities");
      set({ communities: res.data });
      if (res.data.length > 0 && !get().activeCommunity) {
        set({ activeCommunity: res.data[0] });
      }
    } catch (error) {
      console.error("Error fetching communities:", error);
    } finally {
      set({ isLoadingCommunities: false });
    }
  },

  setActiveCommunity: (community) => {
    set({ activeCommunity: community });
  },

  createCommunity: async (data) => {
    try {
      const res = await axiosInstance.post("/communities", data);
      set({ communities: [res.data, ...get().communities], activeCommunity: res.data });
      toast.success("Community created!");
    } catch (error) {
      toast.error("Failed to create community");
    }
  },

  joinCommunity: async (communityId) => {
    try {
      const res = await axiosInstance.post(`/communities/${communityId}/join`);
      set({
        communities: get().communities.map((c) => (c._id === communityId ? res.data : c)),
        activeCommunity: res.data,
      });
      toast.success("Joined community!");
    } catch (error) {
      toast.error("Failed to join community");
    }
  },
}));

