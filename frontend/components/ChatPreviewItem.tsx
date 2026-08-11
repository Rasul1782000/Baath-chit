"use client";

interface ChatPreviewItemProps {
  name: string;
  lastMessage: string;
  time: string;
  badge?: string | number;
  isActive?: boolean;
  isStatus?: boolean;
  statusText?: string;
  avatarColor?: string;
  showCheck?: boolean;
  onClick?: () => void;
}

export default function ChatPreviewItem({
  name,
  lastMessage,
  time,
  badge,
  isActive = false,
  isStatus = false,
  statusText,
  avatarColor = "#007BFF",
  showCheck = false,
  onClick,
}: ChatPreviewItemProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const getAvatarStyle = () => {
    if (isStatus && name === "My Status") {
      return { background: "transparent", border: "2px dashed var(--border-primary)" };
    }
    return { background: avatarColor };
  };

  const getAvatarContent = () => {
    if (isStatus && name === "My Status") {
      return (
        <span className="text-2xl font-light" style={{ color: "var(--text-muted)" }}>
          +
        </span>
      );
    }
    if (isStatus && showCheck) {
      return (
        <span className="text-white text-xs">✓</span>
      );
    }
    return (
      <span className="text-white text-xs font-semibold">{initials}</span>
    );
  };

  const getStatusDot = () => {
    if (!isStatus) return null;
    if (name === "My Status") return null;
    if (showCheck) {
      return (
        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2" style={{ borderColor: "var(--bg-primary)" }} />
      );
    }
    return (
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2" style={{ borderColor: "var(--bg-primary)" }} />
    );
  };

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 ${
        isActive
          ? "bg-[var(--bg-hover)]"
          : "hover:bg-[var(--bg-hover)]"
      }`}
      style={{
        border: isActive ? "1px solid var(--accent-primary)" : "none",
      }}
    >
      <div className="relative flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center overflow-hidden" style={getAvatarStyle() as React.CSSProperties}>
        {getAvatarContent()}
        {getStatusDot()}
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-sm truncate" style={{ color: "var(--text-primary)" }}>
            {name}
          </span>
          <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap flex-shrink-0">
            {time}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm truncate" style={{ color: "var(--text-secondary)" }}>
            {lastMessage}
          </span>
          {badge && (
            <span
              className="flex-shrink-0 min-w-[20px] h-5 px-1.5 text-[10px] font-semibold text-white rounded-full flex items-center justify-center"
              style={{ backgroundColor: "var(--badge-bg)" }}
            >
              {badge}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}