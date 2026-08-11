"use client";

import { useState, useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import { CallIcon, VideoCallIcon, SearchIcon, EmojiIcon, PaperclipIcon, MicIcon, SendIcon, MoreVerticalIcon, ChevronDownIcon } from "./Icons";

const messages = [
  { text: "Good morning 🌞", time: "9:00 AM", isSent: false, sender: "Grillo" },
  { text: "Good morning to you too", time: "9:05 AM", isSent: true },
  { text: "I was atleast able to move out of my house before the storm hit", time: "9:10 AM", isSent: false, sender: "Grillo" },
  { text: "Thank God! I was so worried about you 😥", time: "9:12 AM", isSent: true },
  { text: "You don't have to worry about me, I'm safe now", time: "9:15 AM", isSent: false, sender: "Grillo" },
  { text: "That's a relief to hear 🙏", time: "9:18 AM", isSent: true },
  { text: "I have not been seeing you make comments on my status", time: "9:20 AM", isSent: false, sender: "Grillo" },
  { text: "I've been meaning to reply! Your statuses are great ❤️", time: "9:22 AM", isSent: true },
  { text: "Aww thank you ❤️❤️", time: "9:24 AM", isSent: false, sender: "Grillo" },
  { text: "Where are you staying now?", time: "9:26 AM", isSent: true },
  { text: "I moved in with my sister temporarily", time: "9:28 AM", isSent: false, sender: "Grillo" },
  { text: "That's good, at least you're not alone", time: "9:30 AM", isSent: true },
  { text: "Yeah, it's been nice having her around", time: "9:32 AM", isSent: false, sender: "Grillo" },
  { text: "Well I'm glad you're safe. Let me know if you need anything at all", time: "9:35 AM", isSent: true },
  { text: "I appreciate that so much 💙", time: "9:37 AM", isSent: false, sender: "Grillo" },
];

function MessageInput() {
  const [value, setValue] = useState("");

  const handleSend = () => {
    if (!value.trim()) return;
    setValue("");
  };

  return (
    <div className="flex items-end gap-2 px-4 py-3 border-t" style={{ borderColor: "var(--border-primary)", backgroundColor: "var(--bg-primary)" }}>
      <button
        className="p-2.5 rounded-full transition-colors hover:bg-[var(--bg-hover)] flex-shrink-0"
        style={{ color: "var(--text-muted)" }}
        aria-label="Add emoji"
      >
        <EmojiIcon className="w-6 h-6" />
      </button>

      <div
        className="flex-1 flex items-center px-4 py-2.5 rounded-full"
        style={{ backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border-primary)" }}
      >
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Type a message"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-placeholder)]"
          style={{ color: "var(--text-primary)" }}
        />
        <button
          className="p-1 rounded-full transition-colors hover:opacity-80 flex-shrink-0 ml-2"
          style={{ color: "var(--text-muted)" }}
          aria-label="Attach file"
        >
          <PaperclipIcon className="w-5 h-5" />
        </button>
        {value.trim() ? (
          <button
            onClick={handleSend}
            className="p-1.5 rounded-full transition-colors ml-1 flex-shrink-0"
            style={{ backgroundColor: "var(--accent-primary)", color: "#fff" }}
            aria-label="Send message"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        ) : (
          <button
            className="p-1 rounded-full transition-colors hover:opacity-80 flex-shrink-0 ml-1"
            style={{ color: "var(--text-muted)" }}
            aria-label="Voice message"
          >
            <MicIcon className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}

function ChatHeader({ onBack }: { onBack?: () => void }) {
  return (
    <div
      className="flex items-center justify-between px-4 py-2.5 border-b"
      style={{ borderColor: "var(--border-primary)", backgroundColor: "var(--bg-primary)" }}
    >
      <div className="flex items-center gap-3 min-w-0">
        {onBack && (
          <button
            onClick={onBack}
            className="lg:hidden p-2 rounded-lg transition-colors hover:bg-[var(--bg-hover)] flex-shrink-0"
            style={{ color: "var(--text-muted)" }}
            aria-label="Back to chats"
          >
            <ChevronDownIcon className="w-5 h-5 rotate-90" />
          </button>
        )}
        <div
          className="relative w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: "#EC4899" }}
        >
          <span className="text-white text-xs font-semibold">Gr</span>
          <div
            className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2"
            style={{ backgroundColor: "var(--status-online)", borderColor: "var(--bg-primary)" }}
          />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-bold truncate" style={{ color: "var(--text-primary)" }}>
            Grillo
          </h2>
          <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
            online
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        <button className="p-2 rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: "var(--text-muted)" }} aria-label="Voice call">
          <CallIcon className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: "var(--text-muted)" }} aria-label="Video call">
          <VideoCallIcon className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: "var(--text-muted)" }} aria-label="Search messages">
          <SearchIcon className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-lg transition-colors hover:bg-[var(--bg-hover)]" style={{ color: "var(--text-muted)" }} aria-label="More options">
          <MoreVerticalIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default function ChatWindow({ onBack }: { onBack?: () => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  return (
    <div className="flex flex-col h-full flex-1 min-w-0 bg-[var(--bg-secondary)]">
      <ChatHeader onBack={onBack} />
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-4 chat-watermark"
        style={{ backgroundColor: "var(--bg-secondary)" }}
      >
        <div className="max-w-3xl mx-auto flex flex-col">
          {messages.map((msg, index) => (
            <MessageBubble
              key={index}
              text={msg.text}
              time={msg.time}
              isSent={msg.isSent}
              sender={msg.sender}
              isGrouped={index > 0 && messages[index - 1].isSent === msg.isSent}
            />
          ))}
        </div>
      </div>
      <MessageInput />
    </div>
  );
}