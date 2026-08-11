"use client";

import {
  Menu,
  Sparkles,
  ChevronDown,
  Zap,
  Scale,
  Brain,
  Share2,
  Settings,
  MoreHorizontal,
} from "lucide-react";
import { useAIStore } from "@/lib/ai-store";
import { AI_MODELS, AIModel } from "@/lib/ai-data";
import { Popover } from "./primitives";

function ModelIcon({ icon }: { icon: AIModel["icon"] }) {
  if (icon === "spark")
    return <Zap size={15} style={{ color: "var(--ai-accent)" }} />;
  if (icon === "balance")
    return <Scale size={15} style={{ color: "var(--ai-accent)" }} />;
  return <Brain size={15} style={{ color: "var(--ai-accent)" }} />;
}

function ModelSelector() {
  const model = useAIStore((s) => s.model);
  const setModel = useAIStore((s) => s.setModel);
  const current = AI_MODELS.find((m) => m.id === model) ?? AI_MODELS[1];

  return (
    <Popover
      trigger={
        <button className="ai-model-trigger" aria-label="Select model">
          <ModelIcon icon={current.icon} />
          <span>{current.name}</span>
          <ChevronDown size={15} style={{ color: "var(--ai-text-muted)" }} />
        </button>
      }
      align="start"
      ariaLabel="Model selector"
    >
      {(close) => (
        <>
          <div className="ai-menu-label">Model</div>
          {AI_MODELS.map((m) => (
            <button
              key={m.id}
              className="ai-menu-item"
              data-active={m.id === model}
              style={{
                alignItems: "flex-start",
                gap: 12,
                padding: "11px 10px",
              }}
              onClick={() => {
                setModel(m.id);
                close();
              }}
              aria-current={m.id === model ? "true" : undefined}
            >
              <span
                className="ai-prompt-icon"
                style={{ marginTop: 1, width: 28, height: 28 }}
              >
                <ModelIcon icon={m.icon} />
              </span>
              <span style={{ minWidth: 0 }}>
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: "var(--ai-text)",
                  }}
                >
                  {m.name}
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 500,
                      color: "var(--ai-text-faint)",
                    }}
                  >
                    {m.tagline}
                  </span>
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: 12,
                    color: "var(--ai-text-muted)",
                    lineHeight: 1.4,
                    marginTop: 2,
                  }}
                >
                  {m.description}
                </span>
              </span>
            </button>
          ))}
        </>
      )}
    </Popover>
  );
}

export default function Header() {
  const setMobileDrawer = useAIStore((s) => s.setMobileDrawer);
  const activeId = useAIStore((s) => s.activeId);
  const addToast = useAIStore((s) => s.addToast);

  return (
    <header className="ai-header">
      {/* Mobile menu */}
      <button
        className="ai-icon-btn lg:hidden"
        style={{ width: 38, height: 38 }}
        onClick={() => setMobileDrawer(true)}
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Brand (mobile only, when no conversation) */}
      <div className="lg:hidden" style={{ display: activeId ? "none" : "flex", alignItems: "center", gap: 8 }}>
        <span className="ai-hero-mark" style={{ width: 28, height: 28, borderRadius: 8 }}>
          <Sparkles size={15} />
        </span>
        <span style={{ fontWeight: 700, fontSize: 14, color: "var(--ai-text)" }}>
          BaathKaro
        </span>
      </div>

      <div style={{ display: activeId ? "none" : "flex", alignItems: "center" }} className="hidden lg:flex">
        <ModelSelector />
      </div>

      {/* Right cluster */}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4 }}>
        {activeId && (
          <button
            className="ai-composer-tool"
            onClick={() => addToast("Share link copied", "check")}
            aria-label="Share conversation"
          >
            <Share2 size={17} />
            <span className="hidden sm:inline">Share</span>
          </button>
        )}
        <button
          className="ai-icon-btn"
          style={{ width: 38, height: 38 }}
          onClick={() => addToast("Settings", "info")}
          aria-label="Settings"
        >
          <Settings size={18} />
        </button>
        <button
          className="ai-icon-btn"
          style={{ width: 38, height: 38 }}
          onClick={() => addToast("More options", "info")}
          aria-label="More options"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>
    </header>
  );
}
