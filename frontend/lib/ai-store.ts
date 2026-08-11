/* =========================================================================
   AI Chat — Global state store
   Manages conversations, messages, streaming simulation, search, UI state.
   ========================================================================= */

import { create } from "zustand";
import {
  AI_MODELS,
  Conversation,
  ChatMessage,
  INITIAL_CONVERSATIONS,
  SEED_MESSAGES,
  SAMPLE_REPLY,
} from "./ai-data";

export interface Toast {
  id: string;
  message: string;
  icon?: "check" | "info" | "error";
}

interface AIState {
  conversations: Conversation[];
  messagesByConv: Record<string, ChatMessage[]>;
  activeId: string | null;
  searchQuery: string;
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  searchPaletteOpen: boolean;
  model: string;
  online: boolean;
  loading: boolean;
  firstTime: boolean;
  streamingId: string | null;
  toasts: Toast[];

  // derived
  filteredConversations: () => Conversation[];

  // actions
  newChat: () => void;
  selectConversation: (id: string) => void;
  sendMessage: (text: string) => void;
  stopStreaming: () => void;
  regenerate: (convId: string) => void;
  renameConversation: (id: string, title: string) => void;
  togglePin: (id: string) => void;
  archiveConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  setSearch: (q: string) => void;
  toggleSidebar: () => void;
  setMobileDrawer: (open: boolean) => void;
  openSearchPalette: () => void;
  setSearchPalette: (open: boolean) => void;
  setModel: (id: string) => void;
  setOnline: (online: boolean) => void;
  setFirstTime: (v: boolean) => void;
  addToast: (message: string, icon?: Toast["icon"]) => void;
  removeToast: (id: string) => void;
  setLoading: (v: boolean) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const useAIStore = create<AIState>((set, get) => ({
  conversations: INITIAL_CONVERSATIONS,
  messagesByConv: { ...SEED_MESSAGES },
  activeId: null,
  searchQuery: "",
  sidebarCollapsed: false,
  mobileDrawerOpen: false,
  searchPaletteOpen: false,
  model: "balanced",
  online: true,
  loading: true,
  firstTime: false,
  streamingId: null,
  toasts: [],

  filteredConversations: () => {
    const { conversations, searchQuery } = get();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.preview.toLowerCase().includes(q)
    );
  },

  newChat: () => {
    set({ activeId: null, mobileDrawerOpen: false });
  },

  selectConversation: (id) => {
    set({ activeId: id, mobileDrawerOpen: false });
  },

  sendMessage: (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const state = get();

    // Offline guard
    if (!state.online) {
      state.addToast("You're offline. Reconnect to send.", "error");
      return;
    }

    let convId = state.activeId;
    const isNew = !convId;

    if (isNew) {
      convId = uid();
      const newConv: Conversation = {
        id: convId,
        title:
          trimmed.length > 42 ? trimmed.slice(0, 42) + "…" : trimmed,
        preview: trimmed,
        group: "Today",
        time: "now",
        status: "normal",
      };
      set({
        conversations: [newConv, ...state.conversations],
        messagesByConv: { ...state.messagesByConv, [convId]: [] },
      });
    }

    const id = convId as string;
    const userMsg: ChatMessage = {
      id: uid(),
      role: "user",
      content: trimmed,
    };
    const assistantMsg: ChatMessage = {
      id: uid(),
      role: "assistant",
      content: "",
      status: "streaming",
    };

    const existing = state.messagesByConv[id] ?? [];
    set({
      messagesByConv: {
        ...get().messagesByConv,
        [id]: [...existing, userMsg, assistantMsg],
      },
      activeId: id,
      streamingId: id,
    });

    // Simulated streaming
    let i = 0;
    const full = SAMPLE_REPLY;
    const tick = () => {
      i += Math.max(2, Math.floor(full.length / 90));
      const slice = full.slice(0, i);
      const msgs = get().messagesByConv[id] ?? [];
      const updated = msgs.map((m) =>
        m.id === assistantMsg.id ? { ...m, content: slice } : m
      );
      set({ messagesByConv: { ...get().messagesByConv, [id]: updated } });

      if (i >= full.length) {
        const done = get().messagesByConv[id] ?? [];
        set({
          messagesByConv: {
            ...get().messagesByConv,
            [id]: done.map((m) =>
              m.id === assistantMsg.id ? { ...m, status: "complete" as const } : m
            ),
          },
          streamingId: null,
        });
        return;
      }
      setTimeout(tick, 24);
    };
    setTimeout(tick, 320);
  },

  stopStreaming: () => {
    const id = get().streamingId;
    if (!id) return;
    const msgs = get().messagesByConv[id] ?? [];
    set({
      streamingId: null,
      messagesByConv: {
        ...get().messagesByConv,
        [id]: msgs.map((m) =>
          m.status === "streaming" ? { ...m, status: "complete" as const } : m
        ),
      },
    });
  },

  regenerate: (convId) => {
    if (get().streamingId) return;
    const msgs = get().messagesByConv[convId] ?? [];
    if (msgs.length === 0) return;
    // drop trailing assistant message and re-stream
    const trimmed = [...msgs];
    if (trimmed[trimmed.length - 1]?.role === "assistant") trimmed.pop();
    const assistantMsg: ChatMessage = {
      id: uid(),
      role: "assistant",
      content: "",
      status: "streaming",
    };
    set({
      messagesByConv: {
        ...get().messagesByConv,
        [convId]: [...trimmed, assistantMsg],
      },
      streamingId: convId,
    });

    let i = 0;
    const full = SAMPLE_REPLY;
    const tick = () => {
      i += Math.max(2, Math.floor(full.length / 90));
      const slice = full.slice(0, i);
      const cur = get().messagesByConv[convId] ?? [];
      const updated = cur.map((m) =>
        m.id === assistantMsg.id ? { ...m, content: slice } : m
      );
      set({ messagesByConv: { ...get().messagesByConv, [convId]: updated } });
      if (i >= full.length) {
        const done = get().messagesByConv[convId] ?? [];
        set({
          messagesByConv: {
            ...get().messagesByConv,
            [convId]: done.map((m) =>
              m.id === assistantMsg.id ? { ...m, status: "complete" as const } : m
            ),
          },
          streamingId: null,
        });
        return;
      }
      setTimeout(tick, 24);
    };
    setTimeout(tick, 320);
  },

  renameConversation: (id, title) => {
    const t = title.trim();
    if (!t) return;
    set({
      conversations: get().conversations.map((c) =>
        c.id === id ? { ...c, title: t } : c
      ),
    });
    get().addToast("Conversation renamed", "check");
  },

  togglePin: (id) => {
    const conv = get().conversations.find((c) => c.id === id);
    if (!conv) return;
    const next = conv.status === "pinned" ? "normal" : "pinned";
    set({
      conversations: get().conversations.map((c) =>
        c.id === id ? { ...c, status: next } : c
      ),
    });
    get().addToast(next === "pinned" ? "Pinned" : "Unpinned", "check");
  },

  archiveConversation: (id) => {
    set({
      conversations: get().conversations.map((c) =>
        c.id === id ? { ...c, status: "archived" } : c
      ),
      activeId: get().activeId === id ? null : get().activeId,
    });
    get().addToast("Conversation archived", "check");
  },

  deleteConversation: (id) => {
    const { [id]: _removed, ...rest } = get().messagesByConv;
    set({
      conversations: get().conversations.filter((c) => c.id !== id),
      messagesByConv: rest,
      activeId: get().activeId === id ? null : get().activeId,
    });
    get().addToast("Conversation deleted", "info");
  },

  setSearch: (q) => set({ searchQuery: q }),

  toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),

  setMobileDrawer: (open) => set({ mobileDrawerOpen: open }),

  openSearchPalette: () => set({ searchPaletteOpen: true }),
  setSearchPalette: (open) => set({ searchPaletteOpen: open }),

  setModel: (id) => {
    set({ model: id });
    const m = AI_MODELS.find((x) => x.id === id);
    if (m) get().addToast(`Model: ${m.name}`, "check");
  },

  setOnline: (online) => {
    const was = get().online;
    set({ online });
    if (online && !was) get().addToast("Connection restored", "check");
    if (!online && was) get().addToast("You're offline", "error");
  },

  setFirstTime: (v) => set({ firstTime: v }),

  addToast: (message, icon = "check") => {
    const id = uid();
    set({ toasts: [...get().toasts, { id, message, icon }] });
    setTimeout(() => get().removeToast(id), 2600);
  },

  removeToast: (id) =>
    set({ toasts: get().toasts.filter((t) => t.id !== id) }),

  setLoading: (v) => set({ loading: v }),
}));
