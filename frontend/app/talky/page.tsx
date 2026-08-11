"use client";

import { useState } from "react";
import SidebarNav from "@/components/SidebarNav";
import ChatList from "@/components/ChatList";
import ChatWindow from "@/components/ChatWindow";

export default function TalkyPage() {
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");

  return (
    <div className="flex h-screen w-full overflow-hidden" style={{ backgroundColor: "var(--bg-secondary)" }}>
      {/* Leftmost icon navigation - hidden on small screens */}
      <div className="hidden md:block">
        <SidebarNav />
      </div>

      {/* Primary chat list sidebar */}
      <div
        className={
          mobileView === "chat"
            ? "hidden lg:block"
            : "block w-full lg:w-[var(--chatlist-width)] lg:flex-shrink-0"
        }
      >
        <ChatList onSelectChat={() => setMobileView("chat")} />
      </div>

      {/* Main chat panel */}
      <div
        className={
          mobileView === "chat"
            ? "block flex-1 min-w-0"
            : "hidden lg:block flex-1 min-w-0"
        }
      >
        <ChatWindow onBack={() => setMobileView("list")} />
      </div>
    </div>
  );
}