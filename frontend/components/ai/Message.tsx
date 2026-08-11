"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Sparkles, Copy, RotateCcw, ThumbsUp, ThumbsDown, MoreHorizontal } from "lucide-react";
import { ChatMessage } from "@/lib/ai-data";
import { useAIStore } from "@/lib/ai-store";

/* Lightweight markdown-ish renderer: paragraphs, lists, bold, code, pre. */
function renderContent(content: string) {
  const blocks = content.split(/\n{2,}/);
  return blocks.map((block, bi) => {
    if (block.trim().startsWith("```")) {
      const code = block.replace(/```\w*\n?/g, "").replace(/```/g, "");
      return (
        <pre key={bi}>
          <code>{code}</code>
        </pre>
      );
    }
    const lines = block.split("\n");
    const ordered = /^\s*\d+\.\s/.test(block);
    if (ordered) {
      return (
        <ol key={bi}>
          {lines.map((l, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: inline(l.replace(/^\s*\d+\.\s/, "")) }} />
          ))}
        </ol>
      );
    }
    if (lines.length > 1 && lines.every((l) => /^\s*[-*]\s/.test(l))) {
      return (
        <ul key={bi}>
          {lines.map((l, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: inline(l.replace(/^\s*[-*]\s/, "")) }} />
          ))}
        </ul>
      );
    }
    return <p key={bi} dangerouslySetInnerHTML={{ __html: inline(block) }} />;
  });
}

function inline(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+?)`/g, "<code>$1</code>");
}

function MessageActions({ onCopy, onRegenerate }: { onCopy: () => void; onRegenerate: () => void }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const addToast = useAIStore((s) => s.addToast);
  return (
    <div className="ai-msg-actions" role="group" aria-label="Message actions">
      <button className="ai-msg-action" onClick={onCopy}>
        <Copy size={14} /> Copy
      </button>
      <button className="ai-msg-action" onClick={onRegenerate}>
        <RotateCcw size={14} /> Regenerate
      </button>
      <button
        className="ai-msg-action"
        data-active={vote === "up"}
        onClick={() => {
          setVote("up");
          addToast("Thanks for the feedback", "check");
        }}
      >
        <ThumbsUp size={14} />
      </button>
      <button
        className="ai-msg-action"
        data-active={vote === "down"}
        onClick={() => {
          setVote("down");
          addToast("Thanks for the feedback", "info");
        }}
      >
        <ThumbsDown size={14} />
      </button>
      <button className="ai-msg-action" aria-label="More">
        <MoreHorizontal size={14} />
      </button>
    </div>
  );
}

function UserMessage({ msg, onRegenerate }: { msg: ChatMessage; onRegenerate: () => void }) {
  const addToast = useAIStore((s) => s.addToast);
  return (
    <div className="ai-msg">
      <div
        className="ai-avatar"
        style={{ width: 36, height: 36, background: "var(--ai-surface-2)", color: "var(--ai-text)", border: "1px solid var(--ai-border)" }}
        aria-hidden
      >
        RK
      </div>
      <div>
        <div className="ai-msg-role">You</div>
        <div className="ai-msg-body">
          <p style={{ whiteSpace: "pre-wrap" }}>{msg.content}</p>
        </div>
        <MessageActions
          onCopy={() => {
            navigator.clipboard?.writeText(msg.content);
            addToast("Copied to clipboard", "check");
          }}
          onRegenerate={onRegenerate}
        />
      </div>
    </div>
  );
}

function AssistantMessage({ msg, onRegenerate }: { msg: ChatMessage; onRegenerate: () => void }) {
  const addToast = useAIStore((s) => s.addToast);
  const streaming = msg.status === "streaming";
  return (
    <div className="ai-msg">
      <div className="ai-assistant-avatar" aria-hidden>
        <Sparkles size={18} />
      </div>
      <div>
        <div className="ai-msg-role">Assistant</div>
        <div className="ai-msg-body">
          {streaming && msg.content.length === 0 ? (
            <div className="ai-typing" aria-label="Assistant is typing">
              <span />
              <span />
              <span />
            </div>
          ) : (
            <>
              {renderContent(msg.content)}
              {streaming && <span className="ai-caret" aria-hidden />}
            </>
          )}
        </div>
        {!streaming && (
          <MessageActions
            onCopy={() => {
              navigator.clipboard?.writeText(msg.content);
              addToast("Copied to clipboard", "check");
            }}
            onRegenerate={onRegenerate}
          />
        )}
      </div>
    </div>
  );
}

export { UserMessage, AssistantMessage };
