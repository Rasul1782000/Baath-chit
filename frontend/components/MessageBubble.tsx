"use client";

interface MessageBubbleProps {
  text: string;
  time: string;
  isSent?: boolean;
  sender?: string;
  isGrouped?: boolean;
}

export default function MessageBubble({
  text,
  time,
  isSent = false,
  sender,
  isGrouped = false,
}: MessageBubbleProps) {
  return (
    <div className={`flex w-full ${isSent ? "justify-end" : "justify-start"}`}>
      <div
        className={`relative max-w-[70%] px-4 py-2.5 rounded-2xl shadow-sm ${
          isGrouped ? "mt-1" : "mt-4"
        }`}
        style={
          isSent
            ? {
                backgroundColor: "var(--bubble-sent-bg)",
                color: "var(--bubble-sent-text)",
                borderBottomRightRadius: 6,
              }
            : {
                backgroundColor: "var(--bubble-received-bg)",
                color: "var(--bubble-received-text)",
                border: "1px solid var(--bubble-received-border)",
                borderBottomLeftRadius: 6,
              }
        }
      >
        {!isSent && sender && (
          <span
            className="block mb-1 text-xs font-semibold"
            style={{ color: "var(--accent-primary)" }}
          >
            {sender}
          </span>
        )}
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
          {text}
        </p>
        <span
          className="absolute bottom-1.5 right-3 text-[10px]"
          style={{
            color: isSent
              ? "rgba(255,255,255,0.7)"
              : "var(--text-muted)",
          }}
        >
          {time}
        </span>
      </div>
    </div>
  );
}