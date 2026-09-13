import React, { useState, useRef, useEffect } from "react";
import {
  Image as ImageIcon,
  Send,
  X,
  Mic,
  Square,
  Sparkles,
  Paperclip,
  Smile,
  ChevronUp,
} from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import toast from "react-hot-toast";

const MessageInput = ({ isGroup = false }) => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTimer, setRecordingTimer] = useState(0);
  const [isAiMenuOpen, setIsAiMenuOpen] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingIntervalRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const {
    sendMessage,
    sendGroupMessage,
    selectedUser,
    selectedGroup,
    replyToMessage,
    setReplyToMessage,
    sendTypingIndicator,
    stopTypingIndicator,
    sendGroupTypingIndicator,
    stopGroupTypingIndicator,
    rewriteCurrentText,
  } = useChatStore();

  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    };
  }, []);

  const handleInputChange = (e) => {
    setText(e.target.value);

    if (!isTyping) {
      setIsTyping(true);
      if (isGroup && selectedGroup) sendGroupTypingIndicator(selectedGroup._id);
      else if (selectedUser) sendTypingIndicator(selectedUser._id);
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (isGroup && selectedGroup) stopGroupTypingIndicator(selectedGroup._id);
      else if (selectedUser) stopTypingIndicator(selectedUser._id);
    }, 1000);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  // Voice Recording API handler
  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          setAttachments((prev) => [
            ...prev,
            {
              url: reader.result,
              fileType: "audio",
              fileName: `Voice Note (${recordingTimer}s)`,
              fileSize: audioBlob.size,
            },
          ]);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTimer(0);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTimer((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      toast.error("Microphone access permission denied");
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    }
  };

  // AI Rewrite Handler
  const handleAiAction = async (tone) => {
    if (!text.trim()) {
      toast.error("Enter a message draft first to use AI actions");
      return;
    }
    setIsAiThinking(true);
    setIsAiMenuOpen(false);
    const rewritten = await rewriteCurrentText(text, tone);
    if (rewritten) setText(rewritten);
    setIsAiThinking(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview && attachments.length === 0) return;

    try {
      const payload = {
        text: text.trim(),
        image: imagePreview,
        attachments,
      };

      if (isGroup && selectedGroup) {
        await sendGroupMessage(payload);
      } else if (selectedUser) {
        await sendMessage(payload);
      }

      // Reset Form State
      setText("");
      setImagePreview(null);
      setAttachments([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setReplyToMessage(null);

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      setIsTyping(false);
      if (isGroup && selectedGroup) stopGroupTypingIndicator(selectedGroup._id);
      else if (selectedUser) stopTypingIndicator(selectedUser._id);
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  return (
    <div className="p-3 lg:p-4 bg-slate-900 border-t border-slate-800/80 w-full relative">
      {/* Quoted Message Reply Banner */}
      {replyToMessage && (
        <div className="mb-2 p-2.5 rounded-xl bg-slate-950/80 border border-indigo-500/30 flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-indigo-400">
              Replying to {replyToMessage.senderId?.fullName || "User"}
            </div>
            <div className="text-xs text-slate-300 truncate">
              {replyToMessage.text || "Attachment"}
            </div>
          </div>
          <button
            onClick={() => setReplyToMessage(null)}
            className="p-1 text-slate-400 hover:text-slate-200 rounded-lg cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Attachments & Image Preview Bar */}
      {(imagePreview || attachments.length > 0) && (
        <div className="mb-3 flex items-center gap-3 overflow-x-auto pb-1">
          {imagePreview && (
            <div className="relative shrink-0">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-16 h-16 object-cover rounded-xl border border-slate-700"
              />
              <button
                onClick={() => setImagePreview(null)}
                className="absolute -top-1.5 -right-1.5 p-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700 hover:bg-rose-600 transition-colors"
                type="button"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}

          {attachments.map((att, idx) => (
            <div
              key={idx}
              className="relative p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs text-slate-200 shrink-0"
            >
              <Paperclip className="size-4 text-indigo-400" />
              <span className="max-w-[120px] truncate">{att.fileName}</span>
              <button
                onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                className="p-0.5 text-slate-400 hover:text-rose-400"
                type="button"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Voice Recording Active Bar */}
      {isRecording ? (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
          <div className="flex items-center gap-3">
            <div className="size-3 rounded-full bg-rose-500 animate-ping" />
            <span className="text-xs font-semibold">Recording Voice Note... ({recordingTimer}s)</span>
          </div>

          <button
            type="button"
            onClick={stopVoiceRecording}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Square className="size-3.5" />
            <span>Stop & Attach</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          {/* AI Action Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsAiMenuOpen(!isAiMenuOpen)}
              className="p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/20 transition-all cursor-pointer flex items-center gap-1 text-xs font-medium"
              title="AI Assistant Tools"
            >
              <Sparkles className="size-4 text-purple-400" />
              <span className="hidden sm:inline">AI</span>
            </button>

            {/* AI Tone Menu */}
            {isAiMenuOpen && (
              <div className="absolute bottom-12 left-0 w-48 bg-slate-900 border border-slate-800 rounded-xl p-1.5 shadow-2xl z-30 space-y-1 animate-fade-in">
                <div className="text-[10px] font-semibold text-purple-300 px-2 py-1 uppercase tracking-wider">
                  AI Text Actions
                </div>
                {[
                  { key: "professional", label: "✨ Professional" },
                  { key: "friendly", label: "😊 Friendly" },
                  { key: "concise", label: "⚡ Concise" },
                  { key: "formal", label: "👔 Formal" },
                  { key: "persuasive", label: "🔥 Persuasive" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleAiAction(item.key)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-xs text-slate-200 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Text Input */}
          <div className="flex-1 flex items-center bg-slate-950 border border-slate-800 rounded-2xl px-3 focus-within:ring-2 focus-within:ring-indigo-500/40 focus-within:border-indigo-500/40 transition-all">
            <input
              type="text"
              value={text}
              onChange={handleInputChange}
              placeholder={isAiThinking ? "AI is rewriting draft..." : "Type a message..."}
              disabled={(!selectedUser && !selectedGroup) || isAiThinking}
              className="w-full py-3 bg-transparent text-slate-100 placeholder-slate-500 text-xs sm:text-sm focus:outline-none"
            />

            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageChange}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`p-1.5 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer ${
                imagePreview ? "text-indigo-400" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ImageIcon className="size-4" />
            </button>

            <button
              type="button"
              onClick={startVoiceRecording}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Record Voice Note"
            >
              <Mic className="size-4" />
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={
              (!text.trim() && !imagePreview && attachments.length === 0) ||
              (!selectedUser && !selectedGroup)
            }
            className="p-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md shadow-indigo-600/20 transition-all cursor-pointer shrink-0"
          >
            <Send className="size-4" />
          </button>
        </form>
      )}
    </div>
  );
};

export default MessageInput;
