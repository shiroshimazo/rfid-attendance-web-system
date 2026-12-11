"use client";

import { useSyncExternalStore } from "react";
import {
  getServerToasts,
  getToasts,
  pauseToastAutoDismiss,
  removeToast,
  resumeToastAutoDismiss,
  subscribeToToasts,
} from "@/components/ui/ToastStore";
import { ToastStack } from "@/components/ui/ToastStack";

/* the one mount point: fixed top-right, above dialogs so a save result
   is visible while the form that produced it is still open */
export function ToastViewport() {
  const toasts = useSyncExternalStore(subscribeToToasts, getToasts, getServerToasts);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[100]"
      onPointerEnter={pauseToastAutoDismiss}
      onPointerLeave={resumeToastAutoDismiss}
      onFocus={pauseToastAutoDismiss}
      onBlur={resumeToastAutoDismiss}
    >
      <ToastStack toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
