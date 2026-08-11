"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { useChatStore, useAuthStore } from "@/lib/store";
import { chatApi } from "@/lib/api";
import { Plus, Hash, X } from "lucide-react";

export default function ChannelList() {
  const router = useRouter();
  const pathname = usePathname();
  const { channels, loadChannels, setActiveChannel, activeChannel } =
    useChatStore();
  const { user } = useAuthStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelDesc, setNewChannelDesc] = useState("");
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    loadChannels();
  }, []);

  const handleChannelClick = (channel: any) => {
    setActiveChannel(channel);
    router.push(`/channels/${channel.id}`);
  };

  const handleCreateChannel = async () => {
    if (!newChannelName.trim()) return;
    const token = useAuthStore.getState().token;
    if (!token) return;

    try {
      const channel = await chatApi.createChannel(token, {
        name: newChannelName,
        description: newChannelDesc || undefined,
      });
      loadChannels();
      setActiveChannel(channel);
      router.push(`/channels/${channel.id}`);
      setShowCreateModal(false);
      setNewChannelName("");
      setNewChannelDesc("");
      setCreateError("");
    } catch (err: any) {
      setCreateError(err.message || "Failed to create channel");
    }
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || "??";

  return (
    <div className="w-56 bg-[#0f0f0f] flex flex-col border-r border-white/5">
      {/* Server Header */}
      <div className="h-12 px-3 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <Image src="/logo.png" alt="BaathKaro" width={24} height={24} className="rounded-md" />
          <h2 className="text-white font-semibold text-sm truncate">BaathKaro</h2>
        </div>
        <button className="text-white/40 hover:text-white transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto py-2 px-2">
        <div className="flex items-center justify-between px-1 mb-1">
          <span className="text-[10px] font-semibold uppercase text-white/30 tracking-wider">
            Channels
          </span>
          <button
            onClick={() => setShowCreateModal(true)}
            className="text-white/30 hover:text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {channels.length === 0 && (
          <div className="text-center py-8 px-2">
            <p className="text-white/20 text-xs">No channels yet</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-xs text-purple-400 hover:text-purple-300 mt-1 transition-colors"
            >
              Create one
            </button>
          </div>
        )}

        {channels.map((channel) => {
          const isActive = activeChannel?.id === channel.id;
          return (
            <button
              key={channel.id}
              onClick={() => handleChannelClick(channel)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left mb-0.5 transition-colors ${
                isActive
                  ? "bg-white/10 text-white"
                  : "text-white/50 hover:bg-white/5 hover:text-white/80"
              }`}
            >
              <Hash className="w-3.5 h-3.5 flex-shrink-0 opacity-50" />
              <span className="truncate text-xs">{channel.name}</span>
            </button>
          );
        })}
      </div>

      {/* User Panel */}
      <div className="h-12 bg-[#0a0a0a] px-2 flex items-center gap-2 border-t border-white/5">
        <div className="relative">
          <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-[10px] font-semibold">
            {initials}
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#0a0a0a]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-white truncate">
            {user?.username}
          </div>
          <div className="text-[10px] text-white/30 truncate">Online</div>
        </div>
      </div>

      {/* Create Channel Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] rounded-2xl p-5 w-full max-w-sm shadow-2xl border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white">New Channel</h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewChannelName("");
                  setNewChannelDesc("");
                  setCreateError("");
                }}
                className="text-white/40 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2 rounded-lg mb-3 text-xs">
                {createError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1">
                  Channel Name
                </label>
                <input
                  type="text"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="general"
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 outline-none focus:border-purple-500/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-white/60 mb-1">
                  Description <span className="text-white/20">(optional)</span>
                </label>
                <input
                  type="text"
                  value={newChannelDesc}
                  onChange={(e) => setNewChannelDesc(e.target.value)}
                  placeholder="What's this channel about?"
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 outline-none focus:border-purple-500/50 transition-colors"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewChannelName("");
                  setNewChannelDesc("");
                  setCreateError("");
                }}
                className="flex-1 px-3 py-2 text-white/60 text-xs font-medium hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateChannel}
                disabled={!newChannelName.trim()}
                className="flex-1 px-3 py-2 bg-white text-black text-xs font-semibold rounded-lg transition-colors hover:bg-white/90 disabled:opacity-30"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
