"use client";

import { useChatStore } from "@/lib/store";
import ChannelHeader from "@/components/ChannelHeader";
import MessageList from "@/components/MessageList";
import MessageInput from "@/components/MessageInput";
import Image from "next/image";
import { Hash, Wifi, WifiOff } from "lucide-react";

export default function ChannelsPage() {
  const { activeChannel, wsConnected, channels, isLoadingChannels } =
    useChatStore();

  if (isLoadingChannels) {
    return (
      <div className="flex-1 flex items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-3">
          <Image src="/logo.png" alt="BaathKaro" width={48} height={48} className="rounded-xl animate-pulse" />
          <span className="text-xs text-white/40">Loading channels...</span>
        </div>
      </div>
    );
  }

  if (!activeChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-black">
        <div className="text-center max-w-md px-6">
          {/* Logo */}
          <div className="w-18 h-18 mx-auto mb-6 rounded-2xl flex items-center justify-center bg-gradient-to-br from-purple-500/20 to-pink-500/20 overflow-hidden">
            <Image src="/logo.png" alt="BaathKaro" width={64} height={64} className="rounded-2xl" />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-semibold text-white mb-3">
            Welcome to BaathKaro
          </h2>
          <p className="text-sm text-white/40 mb-8 leading-relaxed">
            {channels.length === 0
              ? "Create your first channel to start chatting and voice calling with friends."
              : "Select a channel from the sidebar to start chatting."}
          </p>

          {/* Connection status */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {wsConnected ? (
              <>
                <Wifi className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">Connected</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-white/30" />
                <span className="text-sm text-white/30">Connecting...</span>
              </>
            )}
          </div>

          {/* Channel count */}
          {channels.length > 0 && (
            <div className="flex items-center justify-center gap-4 text-xs text-white/30">
              <span className="flex items-center gap-1">
                <Hash className="w-3 h-3" />
                {channels.length} channel{channels.length !== 1 ? "s" : ""}
              </span>
            </div>
          )}

          {/* Create First Channel CTA */}
          {channels.length === 0 && (
            <div className="mt-6">
              <button
                onClick={() => {
                  const event = new MouseEvent('click', { bubbles: true });
                  const createBtn = document.querySelector('[data-create-channel]');
                  if (createBtn) (createBtn as HTMLElement).dispatchEvent(event);
                }}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium rounded-lg hover:scale-105 transition-transform"
              >
                Create Your First Channel
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-black overflow-hidden">
      <ChannelHeader />
      <MessageList />
      <MessageInput />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-black overflow-hidden">
      <ChannelHeader />
      <MessageList />
      <MessageInput />
    </div>
  );
}
