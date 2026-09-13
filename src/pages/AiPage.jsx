import React, { useState } from "react";
import { Sparkles, Send, Bot, User, Copy, Check, RefreshCw, FileText, CheckSquare, MessageSquare } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import toast from "react-hot-toast";

const SUGGESTIONS = [
  { label: "Summarize unread workspace chats", prompt: "Please summarize all active conversations and key updates." },
  { label: "Draft a formal response", prompt: "Help me draft a professional response regarding project timelines." },
  { label: "Extract action deliverables", prompt: "Extract key tasks, assignees, and deadlines from recent discussions." },
  { label: "Translate message to Spanish", prompt: "Translate the following text into professional Spanish:" },
];

const AiPage = () => {
  const [messages, setMessages] = useState([
    {
      id: "init",
      role: "assistant",
      text: "Hello! I am your AI Workspace Assistant. How can I help you today? I can summarize chats, rewrite drafts, extract action items, or answer questions about your project.",
    },
  ]);
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const { chatWithAI, isAiThinking, messages: chatMessages } = useChatStore();
  const { authUser } = useAuthStore();

  const handleSend = async (textToSend) => {
    const prompt = textToSend || input;
    if (!prompt.trim() || isAiThinking) return;

    const userMsg = { id: Date.now().toString(), role: "user", text: prompt };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Gather recent chat context if applicable
    const context = chatMessages.slice(-5).map((m) => ({
      senderName: m.senderId?.fullName || "User",
      text: m.text,
    }));

    const responseText = await chatWithAI(prompt, context);
    if (responseText) {
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "assistant", text: responseText },
      ]);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
      {/* AI Assistant Header */}
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/20 text-white font-bold">
            <Sparkles className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-100 text-base">NEXUS AI Assistant</h2>
              <Badge variant="ai">Contextual LLM</Badge>
            </div>
            <p className="text-xs text-slate-400">Powered by Gemini & OpenAI Abstraction</p>
          </div>
        </div>
      </div>

      {/* Conversation timeline */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 custom-scrollbar">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-4 max-w-3xl ${
              m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto flex-row"
            }`}
          >
            {m.role === "user" ? (
              <Avatar src={authUser?.profilePic} name={authUser?.fullName} size="md" />
            ) : (
              <div className="size-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold border border-purple-500/30 shrink-0">
                <Bot className="size-5" />
              </div>
            )}

            <div className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
              <div
                className={`p-4 rounded-2xl border text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-purple-600 text-white border-purple-500 rounded-tr-none"
                    : "bg-slate-900 border-slate-800 text-slate-100 rounded-tl-none"
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
              </div>

              {m.role === "assistant" && (
                <button
                  onClick={() => handleCopy(m.id, m.text)}
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 mt-1 transition-colors cursor-pointer"
                >
                  {copiedId === m.id ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                  <span>{copiedId === m.id ? "Copied" : "Copy output"}</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {isAiThinking && (
          <div className="flex items-center gap-3 animate-fade-in">
            <div className="size-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold border border-purple-500/30">
              <Bot className="size-5" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 text-sm flex items-center gap-2">
              <Sparkles className="size-4 text-purple-400 animate-spin" />
              <span>AI is thinking & analyzing context...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggestion Chips */}
      <div className="px-4 lg:px-8 py-2 bg-slate-950 flex items-center gap-2 overflow-x-auto custom-scrollbar">
        {SUGGESTIONS.map((s, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(s.prompt)}
            className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition-colors shrink-0 cursor-pointer"
          >
            ✨ {s.label}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 max-w-4xl mx-auto"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI anything about your workspace, conversations, or tasks..."
            className="flex-1 py-3 px-4 bg-slate-950 border border-slate-800 rounded-2xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          />
          <Button
            type="submit"
            variant="ai"
            size="md"
            disabled={!input.trim() || isAiThinking}
            icon={Send}
          >
            Send
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AiPage;
