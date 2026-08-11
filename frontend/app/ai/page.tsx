"use client";

import { useEffect } from "react";
import Sidebar from "@/components/ai/Sidebar";
import Header from "@/components/ai/Header";
import Composer from "@/components/ai/Composer";
import WelcomeState from "@/components/ai/WelcomeState";
import ConversationView from "@/components/ai/ConversationView";
import { ToastContainer } from "@/components/ai/primitives";
import { useAIStore } from "@/lib/ai-store";

export default function AIPage() {
  const activeId = useAIStore((s) => s.activeId);
  const sidebarCollapsed = useAIStore((s) => s.sidebarCollapsed);
  const mobileDrawerOpen = useAIStore((s) => s.mobileDrawerOpen);
  const setMobileDrawer = useAIStore((s) => s.setMobileDrawer);
  const openSearchPalette = useAIStore((s) => s.openSearchPalette);
  const newChat = useAIStore((s) => s.newChat);
  const setOnline = useAIStore((s) => s.setOnline);
  const setLoading = useAIStore((s) => s.setLoading);

  // Loading state: show a brief history skeleton whenever a conversation opens.
  useEffect(() => {
    if (!activeId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, [activeId, setLoading]);

  // Keyboard shortcuts + connectivity.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearchPalette();
      } else if (mod && e.key.toLowerCase() === "n") {
        e.preventDefault();
        newChat();
      } else if (e.key === "Escape") {
        const st = useAIStore.getState();
        if (st.searchPaletteOpen) st.setSearchPalette(false);
        else if (st.mobileDrawerOpen) setMobileDrawer(false);
      }
    };
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [openSearchPalette, newChat, setMobileDrawer, setOnline]);

  return (
    <div className="ai-app">
      <div style={{ display: "flex", height: "100%", width: "100%" }}>
        {/* Desktop sidebar */}
        <aside
          className="hidden lg:block"
          style={{
            width: sidebarCollapsed
              ? "var(--ai-sidebar-collapsed-w)"
              : "var(--ai-sidebar-w)",
            flexShrink: 0,
            transition: "width var(--ai-t)",
            borderRight: "1px solid var(--ai-border)",
            overflow: "hidden",
          }}
        >
          <Sidebar />
        </aside>

        {/* Main column */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <Header />
          <main
            style={{
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              position: "relative",
            }}
          >
            {activeId ? (
              <ConversationView convId={activeId} />
            ) : (
              <WelcomeState />
            )}
          </main>
          <Composer />
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className="ai-drawer-scrim"
        data-show={mobileDrawerOpen}
        onClick={() => setMobileDrawer(false)}
        aria-hidden={!mobileDrawerOpen}
      />
      <div
        className="ai-drawer"
        data-show={mobileDrawerOpen}
        role="dialog"
        aria-label="Conversations"
        aria-hidden={!mobileDrawerOpen}
      >
        <Sidebar isMobile />
      </div>

      <ToastContainer />
    </div>
  );
}
