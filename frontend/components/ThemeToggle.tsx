"use client";

import { useTheme } from "@/lib/ThemeProvider";
import { MoonIcon, SunIcon } from "./Icons";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle light/dark mode"
      role="switch"
      aria-checked={isDark}
      className="relative w-12 h-7 rounded-full transition-colors duration-200"
      style={{
        backgroundColor: isDark ? "var(--accent-primary)" : "var(--border-primary)",
      }}
    >
      <span
        className="absolute top-0.5 left-0.5 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm"
        style={{
          backgroundColor: "var(--bg-tertiary)",
          transform: isDark ? "translateX(20px)" : "translateX(0)",
        }}
      >
        {isDark ? (
          <MoonIcon className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
        ) : (
          <SunIcon className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
        )}
      </span>
    </button>
  );
}