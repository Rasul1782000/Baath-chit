"use client";

import { useMemo, useState, useRef } from "react";
import {
  Plus,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  MoreHorizontal,
  Pin,
  Archive,
  Trash2,
  Pencil,
  X,
  Sparkles,
} from "lucide-react";
import { useAIStore } from "@/lib/ai-store";
import { Conversation } from "@/lib/ai-data";
import { Popover, Modal, Tooltip } from "./primitives";

const GROUP_ORDER: Conversation["group"][] = [
  "Today",
  "Yesterday",
  "Previous 7 Days",
  "Older",
];

function ConversationItem({
  conv,
  active,
  onSelect,
  onRename,
  onDelete,
}: {
  conv: Conversation;
  active: boolean;
  onSelect: () => void;
  onRename: () => void;
  onDelete: () => void;
}) {
  const togglePin = useAIStore((s) => s.togglePin);
  const archiveConversation = useAIStore((s) => s.archiveConversation);

  return (
    <div
      className="ai-conv"
      data-active={active}
      data-pinned={conv.status === "pinned"}
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      aria-current={active ? "true" : undefined}
    >
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="ai-conv-title">{conv.title}</div>
        <div className="ai-conv-meta">
          {conv.status === "pinned" ? "Pinned · " : ""}
          {conv.preview}
        </div>
      </div>

      <div className="ai-conv-actions">
        {conv.status === "pinned" && (
          <span className="ai-conv-action ai-pin" title="Pinned" aria-hidden>
            <Pin size={14} fill="currentColor" />
          </span>
        )}
        <Popover
          trigger={
            <button
              className="ai-conv-action"
              aria-label={`More options for ${conv.title}`}
            >
              <MoreHorizontal size={16} />
            </button>
          }
          align="end"
          ariaLabel="Conversation actions"
        >
          {(close) => (
            <>
              <button
                className="ai-menu-item"
                onClick={() => {
                  close();
                  onRename();
                }}
              >
                <Pencil size={15} /> Rename
              </button>
              <button
                className="ai-menu-item"
                onClick={() => {
                  close();
                  togglePin(conv.id);
                }}
              >
                <Pin size={15} /> {conv.status === "pinned" ? "Unpin" : "Pin"}
              </button>
              <button
                className="ai-menu-item"
                onClick={() => {
                  close();
                  archiveConversation(conv.id);
                }}
              >
                <Archive size={15} /> Archive
              </button>
              <div className="ai-menu-sep" />
              <button
                className="ai-menu-item"
                data-danger="true"
                onClick={() => {
                  close();
                  onDelete();
                }}
              >
                <Trash2 size={15} /> Delete
              </button>
            </>
          )}
        </Popover>
      </div>
    </div>
  );
}

function ProfileBlock() {
  return (
    <Popover
      trigger={
        <button className="ai-profile" aria-label="Account menu">
          <span className="ai-avatar" style={{ width: 36, height: 36 }}>
            RK
          </span>
          <span style={{ minWidth: 0, flex: 1, textAlign: "left" }}>
            <span
              style={{
                display: "block",
                fontSize: 13.5,
                fontWeight: 600,
                color: "var(--ai-text)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              Rasul Khan
            </span>
            <span
              style={{
                display: "block",
                fontSize: 11.5,
                color: "var(--ai-text-faint)",
              }}
            >
              Personal
            </span>
          </span>
          <MoreHorizontal size={16} style={{ color: "var(--ai-text-muted)" }} />
        </button>
      }
      align="start"
      side="top"
      ariaLabel="Account"
    >
      {(close) => (
        <>
          <div className="ai-menu-label">Account</div>
          {["Account", "Preferences", "Appearance", "Notifications"].map(
            (item) => (
              <button
                key={item}
                className="ai-menu-item"
                onClick={() => {
                  close();
                }}
              >
                {item}
              </button>
            )
          )}
          <div className="ai-menu-sep" />
          <button
            className="ai-menu-item"
            onClick={() => {
              close();
            }}
          >
            Keyboard shortcuts
          </button>
          <button
            className="ai-menu-item"
            onClick={() => {
              close();
            }}
          >
            Help
          </button>
          <div className="ai-menu-sep" />
          <button
            className="ai-menu-item"
            data-danger="true"
            onClick={() => {
              close();
            }}
          >
            Sign out
          </button>
        </>
      )}
    </Popover>
  );
}

export default function Sidebar({ isMobile = false }: { isMobile?: boolean }) {
  const {
    conversations,
    activeId,
    searchQuery,
    setSearch,
    newChat,
    selectConversation,
    sidebarCollapsed,
    toggleSidebar,
    setMobileDrawer,
    firstTime,
    filteredConversations,
    searchPaletteOpen,
    openSearchPalette,
    setSearchPalette,
  } = useAIStore();

  const [renameTarget, setRenameTarget] = useState<Conversation | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Conversation | null>(null);
  const cmdRef = useRef<HTMLInputElement>(null);

  const renderPalette = () => (
    <div
      className="ai-modal-scrim"
      data-show="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setSearchPalette(false);
      }}
    >
      <div
        className="ai-modal"
        style={{ maxWidth: 520 }}
        role="dialog"
        aria-modal="true"
        aria-label="Search conversations"
      >
        <div className="ai-search">
          <Search
            size={16}
            style={{ position: "absolute", left: 12, color: "var(--ai-text-muted)" }}
          />
          <input
            ref={cmdRef}
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setSearchPalette(false)}
            placeholder="Search conversations…"
            style={{
              width: "100%",
              padding: "12px 12px 12px 38px",
              borderRadius: 12,
              background: "var(--ai-card)",
              border: "1px solid var(--ai-border-accent)",
              color: "var(--ai-text)",
              fontSize: 14,
            }}
          />
        </div>
        <div style={{ marginTop: 12, maxHeight: 280, overflowY: "auto" }}>
          {noResults ? (
            <p style={{ color: "var(--ai-text-muted)", fontSize: 13, textAlign: "center", padding: 16 }}>
              No conversations found
            </p>
          ) : (
            list.map((c) => (
              <button
                key={c.id}
                className="ai-menu-item"
                onClick={() => {
                  selectConversation(c.id);
                  setSearchPalette(false);
                }}
              >
                <span className="ai-avatar" style={{ width: 24, height: 24, fontSize: 9 }}>
                  {c.title.charAt(0).toUpperCase()}
                </span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {c.title}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );

  const renameConversation = useAIStore((s) => s.renameConversation);
  const deleteConversation = useAIStore((s) => s.deleteConversation);

  const list = filteredConversations();
  const grouped = useMemo(() => {
    const map: Record<string, Conversation[]> = {};
    for (const c of list) {
      const pinned = c.status === "pinned" ? "pin" : "rest";
      (map[c.group] ||= []).push(c);
    }
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => {
        const ap = a.status === "pinned" ? 0 : 1;
        const bp = b.status === "pinned" ? 0 : 1;
        return ap - bp;
      });
    }
    return map;
  }, [list]);

  const noConversations = conversations.length === 0;
  const searching = searchQuery.trim().length > 0;
  const noResults = searching && list.length === 0;

  // ---- Collapsed (desktop) compact rail ----
  if (sidebarCollapsed && !isMobile) {
    return (
      <nav className="ai-sidebar" aria-label="Conversations (collapsed)">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            padding: "14px 10px",
          }}
        >
          <Tooltip label="Expand sidebar" side="right">
            <button
              className="ai-icon-btn"
              style={{ width: 40, height: 40 }}
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen size={18} />
            </button>
          </Tooltip>
          <Tooltip label="New chat" side="right">
            <button
              className="ai-icon-btn"
              style={{
                width: 40,
                height: 40,
                background: "var(--ai-accent)",
                color: "#1a1208",
              }}
              onClick={newChat}
              aria-label="New chat"
            >
              <Plus size={18} />
            </button>
          </Tooltip>
          <Tooltip label="Search" side="right">
            <button
              className="ai-icon-btn"
              style={{ width: 40, height: 40 }}
              onClick={openSearchPalette}
              aria-label="Search conversations"
            >
              <Search size={18} />
            </button>
          </Tooltip>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            padding: "8px 0",
          }}
        >
          {conversations
            .filter((c) => c.status !== "archived")
            .slice(0, 12)
            .map((c) => (
              <Tooltip key={c.id} label={c.title} side="right">
                <button
                  className="ai-avatar"
                  style={{
                    width: 38,
                    height: 38,
                    background: "var(--ai-card)",
                    color: "var(--ai-text-secondary)",
                    border: "1px solid var(--ai-border)",
                    fontSize: 11,
                  }}
                  data-active={activeId === c.id}
                  onClick={() => selectConversation(c.id)}
                  aria-label={c.title}
                >
                  {c.title.charAt(0).toUpperCase()}
                </button>
              </Tooltip>
            ))}
        </div>

        <div
          style={{
            padding: "10px 0",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <span
            className="ai-avatar"
            style={{ width: 38, height: 38, fontSize: 12 }}
          >
            RK
          </span>
        </div>

        {searchPaletteOpen && renderPalette()}
      </nav>
    );
  }

  return (
    <nav className="ai-sidebar" aria-label="Conversations">
      {/* Top row: brand + collapse/close */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 14px 8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            className="ai-hero-mark"
            style={{ width: 30, height: 30, borderRadius: 9 }}
          >
            <Sparkles size={16} />
          </span>
          <span
            style={{
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: "-0.01em",
              color: "var(--ai-text)",
            }}
          >
            BaathKaro
          </span>
        </div>
        {isMobile ? (
          <button
            className="ai-icon-btn"
            style={{ width: 34, height: 34 }}
            onClick={() => setMobileDrawer(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        ) : (
          <Tooltip label="Collapse sidebar" side="bottom">
            <button
              className="ai-icon-btn"
              style={{ width: 34, height: 34 }}
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          </Tooltip>
        )}
      </div>

      {/* New chat */}
      <div style={{ padding: "4px 14px 10px" }}>
        <button
          className="ai-newchat ai-focus"
          onClick={newChat}
          aria-label="New chat"
        >
          <Plus size={18} />
          New Chat
          <span
            className="ai-kbd"
            style={{ marginLeft: "auto" }}
            aria-hidden
          >
            ⌘N
          </span>
        </button>
      </div>

      {/* Search */}
      <div style={{ padding: "0 14px 10px" }}>
        <div className="ai-search">
          <Search
            size={16}
            style={{
              position: "absolute",
              left: 12,
              color: "var(--ai-text-muted)",
            }}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
          />
          <span className="ai-kbd" style={{ position: "absolute", right: 10 }}>
            ⌘K
          </span>
        </div>
      </div>

      {/* Conversation list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 8px 12px" }}>
        {noConversations ? (
          <div className="ai-empty" style={{ height: "auto", padding: "32px 16px" }}>
            <div className="ai-empty-icon">
              <Sparkles size={26} />
            </div>
            <p
              style={{
                fontWeight: 600,
                color: "var(--ai-text)",
                fontSize: 15,
              }}
            >
              No conversations yet
            </p>
            <p
              style={{
                color: "var(--ai-text-muted)",
                fontSize: 13,
                maxWidth: 220,
                lineHeight: 1.5,
              }}
            >
              Start your first conversation to see it here.
            </p>
            <button className="ai-newchat ai-focus" onClick={newChat} style={{ marginTop: 6 }}>
              <Plus size={18} /> New Chat
            </button>
          </div>
        ) : noResults ? (
          <div style={{ padding: "40px 16px", textAlign: "center" }}>
            <p
              style={{
                color: "var(--ai-text)",
                fontWeight: 600,
                fontSize: 14,
                marginBottom: 6,
              }}
            >
              No conversations found
            </p>
            <p style={{ color: "var(--ai-text-muted)", fontSize: 13 }}>
              Try a different keyword.
            </p>
          </div>
        ) : (
          GROUP_ORDER.map((group) => {
            const items = grouped[group];
            if (!items || items.length === 0) return null;
            return (
              <div key={group} style={{ marginBottom: 8 }}>
                <div className="ai-group-label">{group}</div>
                {items.map((c) => (
                  <ConversationItem
                    key={c.id}
                    conv={c}
                    active={activeId === c.id}
                    onSelect={() => selectConversation(c.id)}
                    onRename={() => {
                      setRenameTarget(c);
                      setRenameValue(c.title);
                    }}
                    onDelete={() => setDeleteTarget(c)}
                  />
                ))}
              </div>
            );
          })
        )}
      </div>

      {/* First-time hint */}
      {firstTime && noConversations && (
        <div
          style={{
            margin: "0 14px 10px",
            padding: "12px 14px",
            borderRadius: 14,
            background: "var(--ai-accent-soft)",
            border: "1px solid var(--ai-accent-line)",
          }}
        >
          <p
            style={{
              fontSize: 12.5,
              fontWeight: 600,
              color: "var(--ai-accent)",
              marginBottom: 4,
            }}
          >
            Welcome
          </p>
          <p style={{ fontSize: 12.5, color: "var(--ai-text-secondary)", lineHeight: 1.45 }}>
            Ask anything to get started. Try:{" "}
            <em>“Help me plan my next project.”</em>
          </p>
        </div>
      )}

      {/* Profile */}
      <div style={{ padding: "10px 14px 14px", borderTop: "1px solid var(--ai-border)" }}>
        <ProfileBlock />
      </div>

      {/* Rename modal */}
      <Modal open={!!renameTarget} onClose={() => setRenameTarget(null)}>
        <h2 style={{ fontSize: 16, fontWeight: 650, color: "var(--ai-text)", marginBottom: 4 }}>
          Rename conversation
        </h2>
        <p style={{ fontSize: 13, color: "var(--ai-text-muted)", marginBottom: 16 }}>
          Give this conversation a clear, recognizable name.
        </p>
        <input
          autoFocus
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && renameTarget)
              renameConversation(renameTarget.id, renameValue);
            if (e.key === "Escape") setRenameTarget(null);
          }}
          aria-label="Conversation name"
          style={{
            width: "100%",
            padding: "11px 12px",
            borderRadius: 11,
            background: "var(--ai-card)",
            border: "1px solid var(--ai-border-strong)",
            color: "var(--ai-text)",
            fontSize: 14,
            marginBottom: 18,
          }}
        />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button className="ai-btn ai-btn-ghost" onClick={() => setRenameTarget(null)}>
            Cancel
          </button>
          <button
            className="ai-btn ai-btn-primary"
            onClick={() => renameTarget && renameConversation(renameTarget.id, renameValue)}
          >
            Save
          </button>
        </div>
      </Modal>

      {/* Delete modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <h2 style={{ fontSize: 16, fontWeight: 650, color: "var(--ai-text)", marginBottom: 4 }}>
          Delete conversation?
        </h2>
        <p style={{ fontSize: 13.5, color: "var(--ai-text-muted)", lineHeight: 1.5, marginBottom: 20 }}>
          “{deleteTarget?.title}” will be permanently removed. This cannot be undone.
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button className="ai-btn ai-btn-ghost" onClick={() => setDeleteTarget(null)}>
            Cancel
          </button>
          <button
            className="ai-btn ai-btn-danger"
            onClick={() => {
              if (deleteTarget) deleteConversation(deleteTarget.id);
              setDeleteTarget(null);
            }}
          >
            Delete
          </button>
        </div>
      </Modal>
    </nav>
  );
}
