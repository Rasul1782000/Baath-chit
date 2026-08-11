"use client";

import { useState } from "react";
import ChatPreviewItem from "./ChatPreviewItem";
import { SearchIcon, EditIcon, ChevronDownIcon } from "./Icons";

const statusContacts = [
  { name: "My Status", lastMessage: "Tap to add status update", time: "", isStatus: true, avatarColor: "transparent", showCheck: false },
  { name: "Mark", lastMessage: "Active 2h ago", time: "", isStatus: true, statusText: "Active", avatarColor: "#8B5CF6", showCheck: false },
  { name: "Layomi", lastMessage: "Active 5h ago", time: "", isStatus: true, statusText: "Active", avatarColor: "#F59E0B", showCheck: false },
  { name: "Jasper", lastMessage: "Active 1d ago", time: "", isStatus: true, statusText: "Active", avatarColor: "#EC4899", showCheck: false },
  { name: "Mary Phillips", lastMessage: "Active 3d ago", time: "", isStatus: true, statusText: "Active", avatarColor: "#06B6D4", showCheck: false },
];

const chats: {
  name: string;
  lastMessage: string;
  time: string;
  badge?: string | number;
  avatarColor: string;
  isTyping?: boolean;
}[] = [
  { name: "Alfred Benson", lastMessage: "I have not been seeing you make com...", time: "4:35 PM", badge: "5", avatarColor: "#8B5CF6" },
  { name: "Alfred Benson", lastMessage: "Typing", time: "4:35 PM", badge: "2", avatarColor: "#8B5CF6", isTyping: true },
  { name: "Alfred Benson", lastMessage: "I have not been seeing you make com...", time: "5:45 PM", avatarColor: "#8B5CF6" },
  { name: "Alfred Benson", lastMessage: "I have not been seeing you make com...", time: "9:00 AM", avatarColor: "#8B5CF6" },
  { name: "Grillo", lastMessage: "I have not been seeing you make com... ❤️❤️", time: "9:45 AM", avatarColor: "#EC4899" },
  { name: "Alfred Benson", lastMessage: "I have not been seeing you make com...", time: "9:45 AM", avatarColor: "#8B5CF6" },
  { name: "Alfred Benson", lastMessage: "I have not been seeing you make com...", time: "9:45 AM", avatarColor: "#8B5CF6" },
];

const grilloProfile = {
  name: "Grillo",
  lastMessage: "❤️❤️",
  time: "",
  isStatus: true,
  statusText: "Available",
  avatarColor: "#EC4899",
  showCheck: true,
};

export default function ChatList({ onSelectChat }: { onSelectChat?: () => void }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All Messages");

  const filters = ["All Messages", "Groups", "Pinned", "Archived"];

  return (
    <div
      className="flex flex-col h-full w-full"
      style={{
        backgroundColor: "var(--bg-primary)",
        borderRight: "1px solid var(--border-primary)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: "var(--border-primary)" }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: "var(--accent-primary)" }}>
            <span className="text-white font-bold text-lg">B</span>
          </div>
          <span className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>BaathKaro</span>
        </div>
        <button className="p-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors" style={{ color: "var(--text-muted)" }}>
          <ChevronDownIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border-primary)" }}>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: "var(--text-muted)" }}/>
          <input
            type="text"
            placeholder="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-primary)",
            }}
          />
        </div>
      </div>

      {/* Status Section */}
      <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border-primary)" }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            Status
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {statusContacts.map((contact, index) => (
            <ChatPreviewItem
              key={contact.name + index}
              name={contact.name}
              lastMessage={contact.lastMessage}
              time={contact.time}
              isStatus={contact.isStatus}
              statusText={contact.statusText}
              avatarColor={contact.avatarColor}
              showCheck={contact.showCheck}
            />
          ))}
        </div>
      </div>

      {/* Messages Section */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-3 border-b sticky top-0" style={{ 
          borderColor: "var(--border-primary)", 
          backgroundColor: "var(--bg-primary)",
          zIndex: 10 
        }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Messages
            </span>
            <button className="p-1.5 rounded-lg hover:bg-[var(--bg-hover)] transition-colors" style={{ color: "var(--text-muted)" }}>
              <EditIcon className="w-5 h-5" />
            </button>
          </div>
          
          {/* Filter Tabs */}
          <div className="flex gap-1 overflow-x-auto pb-1">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                  activeFilter === filter
                    ? "bg-[var(--accent-primary)] text-white"
                    : "hover:bg-[var(--bg-hover)]"
                }`}
                style={{ color: activeFilter !== filter ? "var(--text-secondary)" : "white" }}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Chat List */}
        <div className="px-2 py-2 space-y-1">
          {chats.map((chat, index) => (
            <ChatPreviewItem
              key={chat.name + index + chat.time}
              name={chat.name}
              lastMessage={chat.lastMessage}
              time={chat.time}
              badge={chat.badge}
              avatarColor={chat.avatarColor}
              isActive={index === 0}
              onClick={onSelectChat}
            />
          ))}
          
          {/* Grillo Profile Card at bottom */}
          <div className="pt-2 border-t" style={{ borderColor: "var(--border-primary)" }}>
            <ChatPreviewItem
              name={grilloProfile.name}
              lastMessage={grilloProfile.lastMessage}
              time={grilloProfile.time}
              isStatus={grilloProfile.isStatus}
              statusText={grilloProfile.statusText}
              avatarColor={grilloProfile.avatarColor}
              showCheck={grilloProfile.showCheck}
              onClick={onSelectChat}
            />
          </div>
        </div>
      </div>
    </div>
  );
}