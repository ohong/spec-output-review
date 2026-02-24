"use client";

import { useState, useCallback, createContext, useContext } from "react";

interface Toast {
  id: string;
  message: string;
  variant: "default" | "error" | "success";
}

interface ToastContextType {
  toasts: Toast[];
  toast: (message: string, variant?: Toast["variant"]) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType>({
  toasts: [],
  toast: () => {},
  dismiss: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback(
    (message: string, variant: Toast["variant"] = "default") => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, message, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    []
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-md px-4 py-3 text-sm shadow-lg transition-all ${
              t.variant === "error"
                ? "bg-red-600 text-white"
                : t.variant === "success"
                  ? "bg-green-600 text-white"
                  : "bg-[var(--foreground)] text-[var(--background)]"
            }`}
          >
            {t.message}
            <button
              onClick={() => dismiss(t.id)}
              className="ml-3 opacity-70 hover:opacity-100"
            >
              x
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
