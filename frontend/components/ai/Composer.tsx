"use client";

import { useRef, useState, useEffect } from "react";
import {
  Plus,
  Paperclip,
  Wrench,
  Mic,
  ArrowUp,
  Square,
  FileText,
  Image as ImageIcon,
  File,
  X,
  Globe,
  Code2,
  Files,
  Brain,
} from "lucide-react";
import { useAIStore } from "@/lib/ai-store";
import { TOOLS } from "@/lib/ai-data";
import { Popover } from "./primitives";

interface Attachment {
  id: string;
  name: string;
  size: string;
  kind: "file" | "image" | "doc";
  progress: number;
}

const uid = () => Math.random().toString(36).slice(2, 9);

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AttachmentMenu({ onPick }: { onPick: (kind: Attachment["kind"]) => void }) {
  const items: { kind: Attachment["kind"]; label: string; icon: JSX.Element }[] = [
    { kind: "file", label: "File", icon: <File size={16} /> },
    { kind: "image", label: "Image", icon: <ImageIcon size={16} /> },
    { kind: "doc", label: "Document", icon: <FileText size={16} /> },
  ];
  return (
    <>
      <div className="ai-menu-label">Attach</div>
      {items.map((it) => (
        <button
          key={it.kind}
          className="ai-menu-item"
          onClick={() => onPick(it.kind)}
        >
          <span className="ai-prompt-icon" style={{ width: 26, height: 26 }}>
            {it.icon}
          </span>
          {it.label}
        </button>
      ))}
    </>
  );
}

function ToolItem({ id }: { id: string }) {
  const t = TOOLS.find((x) => x.id === id)!;
  const icon =
    t.icon === "globe" ? (
      <Globe size={16} />
    ) : t.icon === "code" ? (
      <Code2 size={16} />
    ) : t.icon === "files" ? (
      <Files size={16} />
    ) : t.icon === "image" ? (
      <ImageIcon size={16} />
    ) : (
      <Brain size={16} />
    );
  return (
    <button className="ai-menu-item" onClick={() => {}}>
      <span className="ai-prompt-icon" style={{ width: 26, height: 26 }}>
        {icon}
      </span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 13.5, fontWeight: 600, color: "var(--ai-text)" }}>
          {t.label}
        </span>
        <span style={{ display: "block", fontSize: 11.5, color: "var(--ai-text-muted)" }}>
          {t.desc}
        </span>
      </span>
    </button>
  );
}

export default function Composer() {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [dragging, setDragging] = useState(false);
  const [recording, setRecording] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);

  const sendMessage = useAIStore((s) => s.sendMessage);
  const stopStreaming = useAIStore((s) => s.stopStreaming);
  const streamingId = useAIStore((s) => s.streamingId);
  const activeId = useAIStore((s) => s.activeId);
  const addToast = useAIStore((s) => s.addToast);

  const isStreaming = streamingId === activeId && !!activeId;

  const autosize = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 240) + "px";
  };

  useEffect(() => {
    autosize();
  }, [text]);

  useEffect(() => {
    if (!activeId) {
      setText("");
      setAttachments([]);
    }
  }, [activeId]);

  const submit = () => {
    if (!text.trim() && attachments.length === 0) return;
    if (attachments.some((a) => a.progress < 100)) {
      addToast("Wait for uploads to finish", "error");
      return;
    }
    sendMessage(text);
    setText("");
    setAttachments([]);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const addFiles = (files: FileList | null, forced?: Attachment["kind"]) => {
    if (!files) return;
    Array.from(files.length ? files : []).forEach((f, idx) => {
      const kind: Attachment["kind"] =
        forced ??
        (f.type.startsWith("image/")
          ? "image"
          : f.name.endsWith(".pdf") || f.name.endsWith(".docx")
          ? "doc"
          : "file");
      const att: Attachment = {
        id: uid(),
        name: f.name,
        size: fmtSize(f.size),
        kind,
        progress: 0,
      };
      setAttachments((prev) => [...prev, att]);
      // simulate upload progress
      let p = 0;
      const timer = setInterval(() => {
        p += 18 + Math.random() * 22;
        if (p >= 100) {
          p = 100;
          clearInterval(timer);
          addToast("File uploaded successfully", "check");
        }
        setAttachments((prev) =>
          prev.map((a) => (a.id === att.id ? { ...a, progress: Math.min(100, p) } : a))
        );
      }, 160);
    });
  };

  const removeAtt = (id: string) =>
    setAttachments((prev) => prev.filter((a) => a.id !== id));

  return (
    <div className="ai-composer-wrap">
      <div
        className="ai-composer"
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepth.current++;
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          e.preventDefault();
          dragDepth.current--;
          if (dragDepth.current <= 0) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        {dragging && (
          <div className="ai-drag">
            <Paperclip size={22} />
            Drop files to attach
          </div>
        )}

        <textarea
          ref={taRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Message…  Ask anything, or type / for commands"
          aria-label="Message"
          rows={1}
        />

        {attachments.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              padding: "0 12px 8px",
            }}
          >
            {attachments.map((a) => (
              <div key={a.id} className="ai-attach-chip">
                <span className="ai-attach-icon">
                  {a.kind === "image" ? (
                    <ImageIcon size={16} />
                  ) : a.kind === "doc" ? (
                    <FileText size={16} />
                  ) : (
                    <File size={16} />
                  )}
                </span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="ai-attach-name">{a.name}</div>
                  <div className="ai-attach-meta">
                    {a.progress < 100 ? `Uploading… ${Math.round(a.progress)}%` : a.size}
                  </div>
                  {a.progress < 100 && (
                    <div className="ai-attach-progress">
                      <i style={{ width: `${a.progress}%` }} />
                    </div>
                  )}
                </div>
                <button
                  className="ai-conv-action"
                  onClick={() => removeAtt(a.id)}
                  aria-label={`Remove ${a.name}`}
                  style={{ width: 24, height: 24 }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="ai-composer-row">
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />

          <Popover
            trigger={
              <button className="ai-composer-tool" aria-label="Add attachment">
                <Plus size={18} />
              </button>
            }
            align="start"
            ariaLabel="Attachment options"
          >
            {(close) => (
              <AttachmentMenu
                onPick={(kind) => {
                  close();
                  fileRef.current?.click();
                  // kind is informational; real filtering handled by accept below
                  if (fileRef.current) {
                    fileRef.current.accept =
                      kind === "image"
                        ? "image/*"
                        : kind === "doc"
                        ? ".pdf,.doc,.docx,.txt,.md"
                        : "*/*";
                  }
                }}
              />
            )}
          </Popover>

          <button
            className="ai-composer-tool"
            onClick={() => fileRef.current?.click()}
            aria-label="Attach file"
          >
            <Paperclip size={18} />
          </button>

          <Popover
            trigger={
              <button className="ai-composer-tool" aria-label="Tools">
                <Wrench size={18} />
                <span className="hidden sm:inline">Tools</span>
              </button>
            }
            align="start"
            ariaLabel="Tools"
          >
            {() => (
              <>
                <div className="ai-menu-label">Tools</div>
                {TOOLS.map((t) => (
                  <ToolItem key={t.id} id={t.id} />
                ))}
              </>
            )}
          </Popover>

          <button
            className="ai-composer-tool"
            data-active={recording}
            onClick={() => {
              setRecording((r) => !r);
              addToast(
                recording ? "Voice input stopped" : "Listening… (demo)",
                "info"
              );
            }}
            aria-label="Voice input"
          >
            <Mic size={18} />
          </button>

          <span
            className="ai-kbd"
            style={{ marginLeft: 4, display: text ? "none" : "inline-flex" }}
            aria-hidden
          >
            ⌘↵
          </span>

          {isStreaming ? (
            <button
              className="ai-send"
              onClick={stopStreaming}
              aria-label="Stop generating"
              title="Stop"
            >
              <Square size={16} fill="currentColor" />
            </button>
          ) : (
            <button
              className="ai-send"
              onClick={submit}
              disabled={!text.trim() && attachments.length === 0}
              aria-label="Send message"
            >
              <ArrowUp size={18} strokeWidth={2.4} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
