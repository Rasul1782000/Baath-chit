"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, AlertTriangle, WifiOff, ArrowDown } from "lucide-react";
import { useAIStore } from "@/lib/ai-store";
import { UserMessage, AssistantMessage } from "./Message";

function SkeletonThread() {
  return (
    <div className="ai-thread" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="ai-msg"
          style={{ borderBottom: "1px solid var(--ai-border)" }}
        >
          <div className="ai-skeleton" style={{ width: 36, height: 36, borderRadius: "50%" }} />
          <div>
            <div className="ai-skeleton" style={{ width: 90, height: 12, marginBottom: 12 }} />
            <div className="ai-skeleton" style={{ width: "100%", height: 12, marginBottom: 8 }} />
            <div className="ai-skeleton" style={{ width: "92%", height: 12, marginBottom: 8 }} />
            <div className="ai-skeleton" style={{ width: "70%", height: 12 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorCard({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="ai-error-card">
      <div className="ai-empty-icon" style={{ margin: "0 auto 16px", color: "var(--ai-danger)" }}>
        <AlertTriangle size={28} />
      </div>
      <div className="ai-error-title">Something went wrong</div>
      <p className="ai-error-text">
        We couldn&apos;t generate a response. Your message is safe — nothing was
        lost.
      </p>
      <button className="ai-btn ai-btn-primary" onClick={onRetry}>
        <RefreshCw size={15} /> Try again
      </button>
    </div>
  );
}

export default function ConversationView({ convId }: { convId: string }) {
  const messages = useAIStore((s) => s.messagesByConv[convId] ?? []);
  const streamingId = useAIStore((s) => s.streamingId);
  const online = useAIStore((s) => s.online);
  const loading = useAIStore((s) => s.loading);
  const regenerate = useAIStore((s) => s.regenerate);
  const addToast = useAIStore((s) => s.addToast);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(true);
  const [forcedError, setForcedError] = useState(false);

  // Auto-scroll to bottom while streaming or when user is at bottom.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (atBottom) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, atBottom]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    setAtBottom(dist < 80);
  };

  const isStreaming = streamingId === convId;

  // demo: trigger a transient error if user asks to "fail"
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
  useEffect(() => {
    if (lastUserMsg?.content.toLowerCase().includes("fail")) {
      setForcedError(true);
    } else {
      setForcedError(false);
    }
  }, [lastUserMsg]);

  if (loading) return <SkeletonThread />;

  return (
    <div style={{ position: "relative", height: "100%" }}>
      {/* Offline banner */}
      {!online && (
        <div style={{ padding: "12px 16px 0" }}>
          <div className="ai-banner ai-banner-offline" role="status">
            <WifiOff size={18} />
            <span>
              Connection interrupted. Your message is safe — we&apos;ll reconnect
              automatically.
            </span>
            <button
              className="ai-btn ai-btn-ghost"
              style={{ marginLeft: "auto", padding: "6px 12px" }}
              onClick={() => useAIStore.getState().setOnline(true)}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {forcedError ? (
        <div style={{ height: "100%", display: "flex", alignItems: "center" }}>
          <ErrorCard onRetry={() => { setForcedError(false); regenerate(convId); }} />
        </div>
      ) : (
        <div
          ref={scrollRef}
          onScroll={onScroll}
          style={{ height: "100%", overflowY: "auto" }}
          className="chat-watermark"
        >
          <div className="ai-thread">
            {messages.map((m) =>
              m.role === "user" ? (
                <UserMessage
                  key={m.id}
                  msg={m}
                  onRegenerate={() => regenerate(convId)}
                />
              ) : (
                <AssistantMessage
                  key={m.id}
                  msg={m}
                  onRegenerate={() => regenerate(convId)}
                />
              )
            )}
            {messages.length === 0 && (
              <p style={{ color: "var(--ai-text-muted)", textAlign: "center", padding: 40 }}>
                Start the conversation by sending a message below.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Jump to latest */}
      {!atBottom && !isStreaming && (
        <button
          className="ai-jump"
          onClick={() => {
            const el = scrollRef.current;
            if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
            setAtBottom(true);
          }}
          aria-label="Jump to latest message"
        >
          <ArrowDown size={15} /> New response
        </button>
      )}
    </div>
  );
}
