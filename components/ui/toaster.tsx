"use client";

import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function Toaster() {
  const { toasts } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-full max-w-[420px] flex-col gap-2">
      {toasts.map(({ id, description, className }) => (
        <div
          key={id}
          className={cn(
            "rounded-[10px] bg-white p-4 shadow-drop-3",
            className,
          )}
        >
          {description}
        </div>
      ))}
    </div>
  );
}
