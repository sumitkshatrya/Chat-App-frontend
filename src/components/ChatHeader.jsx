import React, { useState } from "react";
import { X, Phone, Video, Info } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { Avatar } from "./ui/Avatar";
import { CallModal } from "./call/CallModal";

const ChatHeader = () => {
  const { selectedUser, setSelectedUser } = useChatStore();
  const { authUser, presenceMap, socket } = useAuthStore();
  const [activeCall, setActiveCall] = useState(null);

  if (!selectedUser) return null;

  const uPresence = presenceMap[selectedUser._id] || (selectedUser.status === "online" ? "online" : "offline");

  const startCall = (isVideo) => {
    const callData = {
      callerId: authUser._id,
      targetId: selectedUser._id,
      callerName: authUser.fullName,
      callerPic: authUser.profilePic,
      isVideoCall: isVideo,
      isCaller: true,
    };
    setActiveCall(callData);

    if (socket) {
      socket.emit("call:invite", {
        receiverId: selectedUser._id,
        isVideoCall: isVideo,
        callerName: authUser.fullName,
        callerPic: authUser.profilePic,
      });
    }
  };

  return (
    <>
      <div className="p-3 lg:p-4 bg-slate-900 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar
            src={selectedUser.profilePic}
            name={selectedUser.fullName}
            status={uPresence}
            size="md"
          />

          <div>
            <h3 className="font-bold text-slate-100 text-sm sm:text-base">
              {selectedUser.fullName}
            </h3>
            <p className="text-xs text-slate-400">
              {uPresence === "online"
                ? "Online"
                : uPresence === "away"
                ? "Away"
                : uPresence === "dnd"
                ? "Do Not Disturb"
                : "Offline"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Audio Call */}
          <button
            onClick={() => startCall(false)}
            className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Start Audio Call"
          >
            <Phone className="size-4 sm:size-5" />
          </button>

          {/* Video Call */}
          <button
            onClick={() => startCall(true)}
            className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Start Video Call"
          >
            <Video className="size-4 sm:size-5" />
          </button>

          <button
            onClick={() => setSelectedUser(null)}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Close Chat"
          >
            <X className="size-5" />
          </button>
        </div>
      </div>

      {activeCall && (
        <CallModal callData={activeCall} onEndCall={() => setActiveCall(null)} />
      )}
    </>
  );
};

export default ChatHeader;