"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const push = useCallback(
    (message, type = "info", duration = 4500) => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, message, type }]);
      timers.current[id] = setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  const toast = {
    success: (message) => push(message, "success"),
    error: (message) => push(message, "error"),
    info: (message) => push(message, "info"),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const STYLES = {
  success: {
    bar: "bg-beacon",
    icon: "✓",
    iconBg: "bg-beacon text-white",
  },
  error: {
    bar: "bg-distress",
    icon: "!",
    iconBg: "bg-distress text-white",
  },
  info: {
    bar: "bg-ink",
    icon: "i",
    iconBg: "bg-ink text-white",
  },
};

function ToastViewport({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2 px-4 py-4 sm:items-end sm:right-4 sm:left-auto sm:top-4 sm:px-0">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }) {
  const style = STYLES[toast.type] || STYLES.info;
  return (
    <div
      role="status"
      className="pointer-events-auto flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-lg border border-ink/10 bg-white shadow-lg animate-toast-in"
    >
      <span className={`h-full w-1 shrink-0 self-stretch ${style.bar}`} />
      <span className={`mt-3 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${style.iconBg}`}>
        {style.icon}
      </span>
      <p className="flex-1 py-3 pr-2 text-sm leading-snug text-ink">{toast.message}</p>
      <button
        onClick={onDismiss}
        aria-label="Dismiss"
        className="mr-2 mt-2.5 shrink-0 rounded p-1 text-ink/30 transition hover:bg-ink/5 hover:text-ink/60"
      >
        ✕
      </button>
    </div>
  );
}
