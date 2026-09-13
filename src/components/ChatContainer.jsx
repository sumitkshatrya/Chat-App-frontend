import React, { useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { formatMessageTime } from "../lib/utils";
import { Avatar } from "./ui/Avatar";
import {
  Check,
  CheckCheck,
  Smile,
  Reply,
  Pin,
  Bookmark,
  Trash2,
  Edit2,
  MoreVertical,
  Volume2,
} from "lucide-react";

const EMOJI_LIST = ["👍", "❤️", "😂", "😮", "😢", "🔥", "👏"];

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
    isTyping,
    subscribeToTyping,
    toggleReaction,
    editMessage,
    deleteMessage,
    togglePinMessage,
    toggleSaveMessage,
    setReplyToMessage,
  } = useChatStore();

  const { authUser, presenceMap } = useAuthStore();
  const messageEndRef = useRef(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editText, setEditText] = useState("");
  const [hoveredMessageId, setHoveredMessageId] = useState(null);

  useEffect(() => {
    if (selectedUser?._id) {
      getMessages(selectedUser._id);
      subscribeToMessages();
      const unsubscribeTyping = subscribeToTyping();

      return () => {
        unsubscribeFromMessages();
        unsubscribeTyping();
      };
    }
  }, [selectedUser?._id, getMessages, subscribeToMessages, unsubscribeFromMessages, subscribeToTyping]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  const handleStartEdit = (m) => {
    setEditingMessageId(m._id);
    setEditText(m.text);
  };

  const handleSaveEdit = async (mId) => {
    if (editText.trim()) {
      await editMessage(mId, editText.trim());
      setEditingMessageId(null);
    }
  };

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-auto bg-slate-950">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  const uPresence = presenceMap[selectedUser?._id] || (selectedUser?.status === "online" ? "online" : "offline");

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
      <ChatHeader />

      {/* Message Timeline */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 custom-scrollbar">
        {messages?.map((message) => {
          const isOwn = message.senderId === authUser?._id || message.senderId?._id === authUser?._id;

          return (
            <div
              key={message._id}
              onMouseEnter={() => setHoveredMessageId(message._id)}
              onMouseLeave={() => setHoveredMessageId(null)}
              className={`flex gap-3 group relative ${isOwn ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Sender Avatar */}
              <Avatar
                src={isOwn ? authUser?.profilePic : selectedUser?.profilePic}
                name={isOwn ? authUser?.fullName : selectedUser?.fullName}
                size="sm"
                className="mt-1"
              />

              {/* Message Bubble Column */}
              <div className={`flex flex-col max-w-[80%] lg:max-w-[65%] ${isOwn ? "items-end" : "items-start"}`}>
                {/* Quoted Reply Reference */}
                {message.replyTo && (
                  <div className="mb-1 p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300">
                    <span className="font-semibold text-indigo-400">
                      {message.replyTo.senderId?.fullName || "User"}:
                    </span>{" "}
                    {message.replyTo.text || "Attachment"}
                  </div>
                )}

                {/* Main Message Bubble */}
                <div
                  className={`relative p-3.5 rounded-2xl shadow-sm border text-xs sm:text-sm leading-relaxed ${
                    isOwn
                      ? "bg-indigo-600 border-indigo-500 text-white rounded-tr-none"
                      : "bg-slate-900 border-slate-800 text-slate-100 rounded-tl-none"
                  }`}
                >
                  {/* Pinned Tag */}
                  {message.isPinned && (
                    <div className="flex items-center gap-1 text-[10px] text-amber-400 font-semibold mb-1">
                      <Pin className="size-3" /> Pinned
                    </div>
                  )}

                  {/* Inline Image Attachment */}
                  {message.image && (
                    <a href={message.image} target="_blank" rel="noreferrer" className="block mb-2 rounded-xl overflow-hidden">
                      <img src={message.image} alt="Attachment" className="max-h-60 object-cover rounded-xl" />
                    </a>
                  )}

                  {/* Additional Attachments (Voice Audio / Files) */}
                  {message.attachments?.map((att, idx) => (
                    <div key={idx} className="mb-2">
                      {att.fileType === "audio" ? (
                        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-950/40 border border-slate-700/50">
                          <Volume2 className="size-4 text-indigo-300" />
                          <audio controls src={att.url} className="h-8 w-48 sm:w-60" />
                        </div>
                      ) : (
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 p-2 rounded-xl bg-slate-950/40 hover:bg-slate-950/60 border border-slate-700/50 text-indigo-300 font-medium"
                        >
                          <span>📄 {att.fileName || "File Attachment"}</span>
                        </a>
                      )}
                    </div>
                  ))}

                  {/* Text Edit Input vs Plain Text */}
                  {editingMessageId === message._id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="px-2 py-1 bg-slate-950 text-white text-xs rounded border border-slate-700 focus:outline-none"
                      />
                      <button onClick={() => handleSaveEdit(message._id)} className="text-xs bg-indigo-500 px-2 py-1 rounded text-white font-medium">
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className={message.isDeleted ? "italic opacity-60 text-xs" : ""}>{message.text}</p>
                  )}

                  {/* Edited tag */}
                  {message.isEdited && <span className="text-[10px] opacity-70 ml-1">(edited)</span>}

                  {/* Emoji Reactions List */}
                  {message.reactions?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {message.reactions.map((r, i) => (
                        <span
                          key={i}
                          onClick={() => toggleReaction(message._id, r.emoji)}
                          className="px-1.5 py-0.5 rounded-full bg-slate-950/60 border border-slate-800 text-xs cursor-pointer hover:scale-110 transition-transform"
                        >
                          {r.emoji}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Time & Read Receipt */}
                <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500">
                  <span>{formatMessageTime(message.createdAt)}</span>
                  {isOwn && (
                    <span>
                      {message.readBy?.length > 1 ? (
                        <CheckCheck className="size-3 text-indigo-400" title="Read" />
                      ) : (
                        <Check className="size-3 text-slate-400" title="Sent" />
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Message Context Action Bar on Hover */}
              {hoveredMessageId === message._id && !message.isDeleted && (
                <div
                  className={`absolute top-0 ${
                    isOwn ? "right-[70%]" : "left-[70%]"
                  } bg-slate-900 border border-slate-800 rounded-xl p-1 shadow-xl flex items-center gap-1 z-20 animate-fade-in`}
                >
                  {/* Emoji Quick Picker */}
                  {EMOJI_LIST.slice(0, 4).map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => toggleReaction(message._id, emoji)}
                      className="p-1 hover:bg-slate-800 rounded text-xs transition-transform hover:scale-125 cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}

                  <button
                    onClick={() => setReplyToMessage(message)}
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded cursor-pointer"
                    title="Reply"
                  >
                    <Reply className="size-3.5" />
                  </button>

                  <button
                    onClick={() => togglePinMessage(message._id)}
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-amber-400 rounded cursor-pointer"
                    title="Pin"
                  >
                    <Pin className="size-3.5" />
                  </button>

                  <button
                    onClick={() => toggleSaveMessage(message._id)}
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-indigo-400 rounded cursor-pointer"
                    title="Bookmark"
                  >
                    <Bookmark className="size-3.5" />
                  </button>

                  {isOwn && (
                    <>
                      <button
                        onClick={() => handleStartEdit(message)}
                        className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="size-3.5" />
                      </button>
                      <button
                        onClick={() => deleteMessage(message._id)}
                        className="p-1 hover:bg-slate-800 text-slate-400 hover:text-rose-400 rounded cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Realtime Bouncing Typing Indicator */}
        {isTyping && selectedUser && (
          <div className="flex items-center gap-3 animate-fade-in">
            <Avatar src={selectedUser?.profilePic} name={selectedUser?.fullName} size="sm" />
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-xs flex items-center gap-1.5">
              <span className="size-1.5 bg-slate-400 rounded-full animate-bounce" />
              <span className="size-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="size-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              <span className="ml-1 text-[11px] font-medium">{selectedUser.fullName} is typing...</span>
            </div>
          </div>
        )}

        <div ref={messageEndRef} />
      </div>

      <MessageInput />
    </div>
  );
};

export default ChatContainer;