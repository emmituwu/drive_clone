"use client";

import * as React from "react";

type ToastProps = {
  id: string;
  description?: React.ReactNode;
  className?: string;
};

const TOAST_LIMIT = 3;
const TOAST_REMOVE_DELAY = 4000;

let count = 0;
const listeners: Array<(toasts: ToastProps[]) => void> = [];
let memoryState: ToastProps[] = [];

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

function dispatch(toasts: ToastProps[]) {
  memoryState = toasts;
  listeners.forEach((listener) => listener(memoryState));
}

function dismiss(toastId?: string) {
  if (toastId) {
    dispatch(memoryState.filter((toast) => toast.id !== toastId));
    return;
  }

  dispatch([]);
}

export function toast({
  description,
  className,
}: Omit<ToastProps, "id">) {
  const id = genId();

  dispatch([...memoryState, { id, description, className }].slice(-TOAST_LIMIT));

  setTimeout(() => dismiss(id), TOAST_REMOVE_DELAY);
}

export function useToast() {
  const [toasts, setToasts] = React.useState<ToastProps[]>(memoryState);

  React.useEffect(() => {
    listeners.push(setToasts);
    return () => {
      const index = listeners.indexOf(setToasts);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return { toast, toasts, dismiss };
}
