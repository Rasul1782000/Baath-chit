"use client";

import { useEffect, useRef } from "react";
import { useChatStore, useAuthStore } from "@/lib/store";

export default function MessageList() {
  const { messages, typingUsers } = useChatStore();
  const { user } = useAuthStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getInitials = (username: string) =>
    username.slice(0, 2).toUpperCase();

  const getAvatarColor = (username: string) => {
    const colors = [
      "#8b5cf6",
      "#ec4899",
      "#06b6d4",
      "#10b981",
      "#f59e0b",
      "#ef4444",
    ];
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="flex-1 overflow-y-auto px-3 py-3">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mb-3">
            <svg
              className="w-6 h-6 text-white/30"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-white/80 mb-1">
            No messages yet
          </h3>
          <p className="text-xs text-white/30">
            Start the conversation below
          </p>
        </div>
      )}

      {messages.map((msg, index) => {
        const prevMsg = messages[index - 1];
        const isGrouped =
          prevMsg &&
          prevMsg.username === msg.username &&
          new Date(msg.created_at).getTime() -
            new Date(prevMsg.created_at).getTime() <
            7 * 60 * 1000;
        const isOwn = msg.username === user?.username;

        return (
          <div
            key={msg.id}
            className={`group ${!isGrouped ? "mt-3" : "mt-0.5"}`}
          >
            {!isGrouped ? (
              <div className="flex gap-2.5">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0"
                  style={{ backgroundColor: getAvatarColor(msg.username) }}
                >
                  {getInitials(msg.username)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className={`text-xs font-medium ${isOwn ? "text-purple-400" : "text-white/90"}`}>
                      {msg.username}
                    </span>
                    <span className="text-[10px] text-white/20">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-white/70 break-words leading-relaxed">
                    {msg.content}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex gap-2.5">
                <div className="w-7 flex-shrink-0 flex items-center justify-center">
                  <span className="text-[9px] text-white/20 opacity-0 group-hover:opacity-100 transition-opacity">
                    {new Date(msg.created_at).toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </span>
                </div>
                <p className="text-sm text-white/70 break-words leading-relaxed">
                  {msg.content}
                </p>
              </div>
            )}
          </div>
        );
      })}

      {typingUsers.length > 0 && (
        <div className="flex items-center gap-2 mt-2 pl-2">
          <div className="flex gap-0.5">
            <div className="w-1 h-1 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-1 h-1 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-1 h-1 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
          <span className="text-[10px] text-white/30">
            {typingUsers.join(", ")} typing...
          </span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
