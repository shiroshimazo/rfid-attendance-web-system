export type ToastKind = "success" | "info" | "error" | "warning";

export type ToastAction = { label: string; onClick: () => void };

export type ToastItem = {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
  action?: ToastAction;
};

type ToastOptions = { description?: string; action?: ToastAction };

/* the stack shows three: newest in front, the two before it tucked behind */
export const MAX_TOASTS = 3;

const AUTO_DISMISS_MS = 5000;
const ERROR_AUTO_DISMISS_MS = 8000;

const EMPTY_TOASTS: ToastItem[] = [];

let toasts: ToastItem[] = EMPTY_TOASTS;
let nextToastId = 0;
const listeners = new Set<() => void>();
const dismissTimers = new Map<number, ReturnType<typeof setTimeout>>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function subscribeToToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToasts() {
  return toasts;
}

/* stable empty snapshot for the server render, so hydration does not loop */
export function getServerToasts() {
  return EMPTY_TOASTS;
}

function clearDismissTimer(toastId: number) {
  const timer = dismissTimers.get(toastId);
  if (timer !== undefined) {
    clearTimeout(timer);
    dismissTimers.delete(toastId);
  }
}

function scheduleAutoDismiss(toastItem: ToastItem) {
  clearDismissTimer(toastItem.id);
  const delay = toastItem.kind === "error" ? ERROR_AUTO_DISMISS_MS : AUTO_DISMISS_MS;
  dismissTimers.set(
    toastItem.id,
    setTimeout(() => removeToast(toastItem.id), delay),
  );
}

export function removeToast(toastId: number) {
  clearDismissTimer(toastId);
  if (!toasts.some((toastItem) => toastItem.id === toastId)) return;
  toasts = toasts.filter((toastItem) => toastItem.id !== toastId);
  emitChange();
}

/* hovering or focusing the stack pauses auto-dismiss, so a toast cannot
   leave while its action button is being read or reached for */
export function pauseToastAutoDismiss() {
  dismissTimers.forEach((timer) => clearTimeout(timer));
  dismissTimers.clear();
}

export function resumeToastAutoDismiss() {
  toasts.forEach((toastItem) => scheduleAutoDismiss(toastItem));
}

function pushToast(kind: ToastKind, title: string, options?: ToastOptions) {
  const toastItem: ToastItem = {
    id: nextToastId++,
    kind,
    title,
    body: options?.description,
    action: options?.action,
  };
  toasts = [toastItem, ...toasts].slice(0, MAX_TOASTS);
  /* toasts pushed past the visible three leave with their timers cleared */
  const keptToastIds = new Set(toasts.map((item) => item.id));
  dismissTimers.forEach((timer, toastId) => {
    if (!keptToastIds.has(toastId)) {
      clearTimeout(timer);
      dismissTimers.delete(toastId);
    }
  });
  emitChange();
  scheduleAutoDismiss(toastItem);
}

export const toast = {
  success: (title: string) => pushToast("success", title),
  error: (title: string) => pushToast("error", title),
  warning: (title: string) => pushToast("warning", title),
  info: (title: string, options?: ToastOptions) => pushToast("info", title, options),
};
