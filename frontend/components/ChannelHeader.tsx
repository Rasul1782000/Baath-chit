"use client";

import { useChatStore } from "@/lib/store";
import { Hash, Phone, Search, Menu, Wifi, WifiOff } from "lucide-react";

export default function ChannelHeader() {
  const { activeChannel, onlineUsers, typingUsers, wsConnected } =
    useChatStore();

  if (!activeChannel) return null;

  return (
    <div className="h-12 px-3 flex items-center border-b border-white/5 bg-[#0a0a0a]">
      {/* Mobile menu button */}
      <button className="md:hidden mr-2 text-white/60 hover:text-white transition-colors">
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-2 min-w-0">
        <Hash className="w-4 h-4 text-white/40 flex-shrink-0" />
        <span className="text-white font-medium text-sm truncate">
          {activeChannel.name}
        </span>
        {activeChannel.description && (
          <>
            <div className="w-px h-4 bg-white/10 mx-1 hidden sm:block" />
            <span className="text-xs text-white/30 truncate hidden sm:block">
              {activeChannel.description}
            </span>
          </>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <span className="text-[10px] text-green-400 hidden sm:block">
            {typingUsers[0]} typing...
          </span>
        )}

        {/* Connection status */}
        <div
          className={`w-2 h-2 rounded-full ${
            wsConnected ? "bg-green-500" : "bg-yellow-500 animate-pulse"
          }`}
          title={wsConnected ? "Connected" : "Connecting..."}
        />

        <button className="text-white/30 hover:text-white transition-colors hidden sm:block">
          <Phone className="w-4 h-4" />
        </button>

        <div className="relative hidden sm:block">
          <input
            type="text"
            placeholder="Search"
            className="w-28 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white placeholder:text-white/20 outline-none focus:w-40 focus:border-purple-500/30 transition-all"
          />
          <Search className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 text-white/20" />
        </div>

        {/* Online badge */}
        <div className="flex items-center gap-1 px-2 py-1 bg-white/5 rounded-lg">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
          <span className="text-[10px] text-white/50">
            {onlineUsers.length || 0}
          </span>
        </div>
      </div>
    </div>
  );
}
