"use client";

import { useState, useRef, useEffect } from "react";
import { useChatStore } from "@/lib/store";
import { Plus, Send, Smile } from "lucide-react";

export default function MessageInput() {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { activeChannel, sendMessage, ws } = useChatStore();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (activeChannel) {
      inputRef.current?.focus();
    }
  }, [activeChannel]);

  const handleTyping = () => {
    if (!isTyping && ws && activeChannel) {
      setIsTyping(true);
      ws.send(
        JSON.stringify({ type: "typing", channel_id: activeChannel.id })
      );
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !activeChannel) return;

    sendMessage(activeChannel.id, message.trim());
    setMessage("");
    setIsTyping(false);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  if (!activeChannel) return null;

  return (
    <div className="px-3 pb-3 pt-1">
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2"
      >
        <button
          type="button"
          className="text-white/30 hover:text-white/60 transition-colors flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
        </button>

        <textarea
          ref={inputRef}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            handleTyping();
          }}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${activeChannel.name}`}
          className="flex-1 bg-transparent text-sm text-white placeholder:text-white/20 resize-none outline-none max-h-24 leading-relaxed"
          rows={1}
          style={{
            height: "auto",
            minHeight: "20px",
          }}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement;
            target.style.height = "auto";
            target.style.height = Math.min(target.scrollHeight, 96) + "px";
          }}
        />

        <button
          type="button"
          className="text-white/30 hover:text-white/60 transition-colors flex-shrink-0 hidden sm:block"
        >
          <Smile className="w-4 h-4" />
        </button>

        <button
          type="submit"
          disabled={!message.trim()}
          className="bg-white text-black rounded-lg p-1.5 hover:bg-white/90 transition-all disabled:opacity-20 disabled:cursor-not-allowed flex-shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
