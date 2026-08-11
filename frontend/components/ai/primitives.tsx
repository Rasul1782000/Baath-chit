"use client";

import {
  cloneElement,
  ReactElement,
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Check, Info, AlertCircle } from "lucide-react";
import { useAIStore } from "@/lib/ai-store";

/* ------------------------------------------------------------------ */
/* Popover — anchored menu/panel with outside-click + Escape handling */
/* ------------------------------------------------------------------ */

type Side = "bottom" | "top";
type Align = "start" | "end" | "center";

export function Popover({
  trigger,
  children,
  align = "start",
  side = "bottom",
  panelClassName,
  panelStyle,
  ariaLabel,
}: {
  trigger: ReactElement;
  children: (close: () => void) => ReactNode;
  align?: Align;
  side?: Side;
  panelClassName?: string;
  panelStyle?: React.CSSProperties;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const setTriggerNode = useCallback((node: HTMLElement | null) => {
    triggerRef.current = node;
  }, []);

  const update = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const ph = panelRef.current?.offsetHeight ?? 0;
    const pw = panelRef.current?.offsetWidth ?? 0;
    let top = side === "bottom" ? r.bottom + 8 : r.top - ph - 8;
    let left =
      align === "start"
        ? r.left
        : align === "end"
        ? r.right - pw
        : r.left + r.width / 2 - pw / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
    top = Math.max(8, Math.min(top, window.innerHeight - ph - 8));
    setCoords({ top, left });
  }, [align, side]);

  useLayoutEffect(() => {
    if (open) update();
  }, [open, update]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (panelRef.current?.contains(e.target as Node)) return;
      if (triggerRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = () => update();
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onScroll);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open, update]);

  return (
    <>
      {cloneElement(trigger as ReactElement<any>, {
        ref: setTriggerNode,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-label": ariaLabel,
        onClick: (e: React.MouseEvent) => {
          (trigger as ReactElement<{ onClick?: (e: React.MouseEvent) => void }>).props.onClick?.(e);
          setOpen((o) => !o);
        },
      })}
      {open && (
        <div
          ref={panelRef}
          className={`ai-popover ${panelClassName ?? ""}`}
          style={{ top: coords.top, left: coords.left, ...panelStyle }}
          data-show="true"
          role="menu"
          aria-label={ariaLabel}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                            */
/* ------------------------------------------------------------------ */

export function Tooltip({
  label,
  children,
  side = "right",
}: {
  label: string;
  children: ReactElement;
  side?: "right" | "bottom" | "top";
}) {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const ref = useRef<HTMLElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);

  const place = () => {
    const el = ref.current;
    const tip = tipRef.current;
    if (!el || !tip) return;
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    let top = r.top + r.height / 2 - h / 2;
    let left = r.right + 10;
    if (side === "bottom") {
      top = r.bottom + 8;
      left = r.left + r.width / 2 - w / 2;
    } else if (side === "top") {
      top = r.top - h - 8;
      left = r.left + r.width / 2 - w / 2;
    }
    setPos({ top, left });
  };

  return (
    <span
      style={{ display: "inline-flex" }}
      onMouseEnter={() => {
        setShow(true);
        requestAnimationFrame(place);
      }}
      onMouseLeave={() => setShow(false)}
      onFocus={() => {
        setShow(true);
        requestAnimationFrame(place);
      }}
      onBlur={() => setShow(false)}
    >
      {cloneElement(children as ReactElement<any>, {
        ref: (n: HTMLElement | null) => (ref.current = n),
      })}
      <span ref={tipRef} className="ai-tooltip" style={{ top: pos.top, left: pos.left }} data-show={show} role="tooltip">
        {label}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Modal                                                              */
/* ------------------------------------------------------------------ */

export function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="ai-modal-scrim"
      data-show="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ai-modal" role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toasts                                                             */
/* ------------------------------------------------------------------ */

export function ToastContainer() {
  const toasts = useAIStore((s) => s.toasts);
  return (
    <div className="ai-toast-wrap" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <div key={t.id} className="ai-toast">
          {t.icon === "error" ? (
            <AlertCircle size={16} />
          ) : t.icon === "info" ? (
            <Info size={16} />
          ) : (
            <Check size={16} />
          )}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
