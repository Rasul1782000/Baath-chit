"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useChatStore } from "@/lib/store";
import ChannelHeader from "@/components/ChannelHeader";
import MessageList from "@/components/MessageList";
import MessageInput from "@/components/MessageInput";

export default function ChannelPage() {
  const params = useParams();
  const channelId = params.channelId as string;
  const { channels, setActiveChannel, activeChannel } = useChatStore();

  useEffect(() => {
    const channel = channels.find((c) => c.id === channelId);
    if (channel) {
      setActiveChannel(channel);
    }
  }, [channelId, channels]);

  if (!activeChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-black">
        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
}
