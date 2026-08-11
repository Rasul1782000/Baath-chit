"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, useChatStore } from "@/lib/store";
import Sidebar from "@/components/Sidebar";
import ChannelList from "@/components/ChannelList";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { token, user, isLoading, loadUser } = useAuthStore();
  const { channels, loadChannels, connectWebSocket, disconnectWebSocket } =
    useChatStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isLoading && !token) {
      router.push("/login");
      return;
    }
    if (token && !user) {
      loadUser();
    }
  }, [token, isLoading, router, user, loadUser]);

  useEffect(() => {
    if (token && user) {
      loadChannels();
      connectWebSocket();
      setIsReady(true);
      return () => disconnectWebSocket();
    }
  }, [token, user]);

  if (isLoading || !user || !isReady) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-black">
      {/* Desktop: Left sidebar */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>
      {/* Desktop: Channel list */}
      <div className="hidden lg:block">
        <ChannelList />
      </div>
      <main className="flex-1 flex flex-col bg-black min-w-0">{children}</main>
    </div>
  );
}
