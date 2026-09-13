import React, { useState, useEffect } from "react";
import { LeftSidebar } from "./LeftSidebar";
import { RightContextPanel } from "./RightContextPanel";
import { CommandPalette } from "../ui/CommandPalette";
import { useChatStore } from "../../store/useChatStore";
import { Menu, Info, Sparkles } from "lucide-react";

export const AppLayout = ({ children }) => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const { selectedUser, selectedGroup } = useChatStore();

  useEffect(() => {
    const handleOpenCmd = () => setIsCommandPaletteOpen(true);
    window.addEventListener("open-command-palette", handleOpenCmd);
    return () => window.removeEventListener("open-command-palette", handleOpenCmd);
  }, []);

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans antialiased">
      {/* Desktop Left Sidebar */}
      <div className="hidden lg:block h-full">
        <LeftSidebar onOpenCommandPalette={() => setIsCommandPaletteOpen(true)} />
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative w-80 max-w-[80vw] h-full z-50 animate-slide-in">
            <LeftSidebar onOpenCommandPalette={() => setIsCommandPaletteOpen(true)} />
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-slate-950">
        {/* Mobile Header Bar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <Menu className="size-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
              <Sparkles className="size-4" />
            </div>
            <span className="font-bold text-sm text-slate-100">NEXUS AI</span>
          </div>

          {(selectedUser || selectedGroup) ? (
            <button
              onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <Info className="size-5" />
            </button>
          ) : (
            <div className="size-8" />
          )}
        </div>

        {/* Dynamic Route Content */}
        <main className="flex-1 flex min-h-0 min-w-0 overflow-hidden relative">
          <div className="flex-1 flex flex-col min-h-0 min-w-0">{children}</div>

          {/* Desktop Right Context Panel */}
          {isRightPanelOpen && (selectedUser || selectedGroup) && (
            <div className="hidden lg:block h-full animate-fade-in">
              <RightContextPanel onClose={() => setIsRightPanelOpen(false)} />
            </div>
          )}
        </main>
      </div>

      {/* Mobile Right Context Drawer */}
      {isRightPanelOpen && (selectedUser || selectedGroup) && (
        <div className="fixed inset-0 z-40 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setIsRightPanelOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full z-50 animate-slide-in-right">
            <RightContextPanel onClose={() => setIsRightPanelOpen(false)} />
          </div>
        </div>
      )}

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
    </div>
  );
};
