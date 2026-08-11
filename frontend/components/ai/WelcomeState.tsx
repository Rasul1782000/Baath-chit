"use client";

import { Sparkles, Hammer, GraduationCap, Code2, LineChart } from "lucide-react";
import { PROMPT_SUGGESTIONS } from "@/lib/ai-data";
import { useAIStore } from "@/lib/ai-store";

function SuggestIcon({ icon }: { icon: string }) {
  if (icon === "build") return <Hammer size={16} />;
  if (icon === "learn") return <GraduationCap size={16} />;
  if (icon === "code") return <Code2 size={16} />;
  return <LineChart size={16} />;
}

export default function WelcomeState() {
  const sendMessage = useAIStore((s) => s.sendMessage);
  const firstTime = useAIStore((s) => s.firstTime);

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 20px 80px",
        overflowY: "auto",
      }}
    >
      <span className="ai-hero-mark" aria-hidden>
        <Sparkles size={28} />
      </span>

      <h1 className="ai-display ai-hero-title" style={{ marginTop: 22, textAlign: "center" }}>
        What are you working on?
      </h1>

      <p className="ai-hero-sub" style={{ marginTop: 12, textAlign: "center" }}>
        Ask questions, explore ideas, write code, or work through complex
        problems. Start typing and we&apos;ll take it from there.
      </p>

      {firstTime && (
        <div
          style={{
            marginTop: 18,
            padding: "10px 16px",
            borderRadius: 12,
            background: "var(--ai-accent-soft)",
            border: "1px solid var(--ai-accent-line)",
            fontSize: 13,
            color: "var(--ai-text-secondary)",
          }}
        >
          Welcome — try{" "}
          <em style={{ color: "var(--ai-accent)" }}>
            “Help me plan my next project.”
          </em>
        </div>
      )}

      {/* Prompt suggestion cards */}
      <div
        style={{
          marginTop: 36,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          width: "100%",
          maxWidth: 720,
        }}
      >
        {PROMPT_SUGGESTIONS.map((p) => (
          <button
            key={p.id}
            className="ai-prompt-card ai-focus"
            onClick={() => sendMessage(p.prompt)}
          >
            <span className="ai-prompt-icon">
              <SuggestIcon icon={p.icon} />
            </span>
            <span className="ai-prompt-title">{p.title}</span>
            <span className="ai-prompt-desc">{p.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
