"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import * as React from "react";
import { originFromLastPress } from "@/lib/pointer-origin";
import { cn } from "@/lib/utils";

// shadcn/ui-style dialog on Radix primitives.
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

/** A centred dialog that grows out of whatever the visitor pressed to open it, and shrinks back on close. */
export function DialogContent({
  className,
  children,
  hideClose,
  overlayClassName,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { hideClose?: boolean; overlayClassName?: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          "fixed inset-0 z-[70] bg-obsidian/80 backdrop-blur-md data-[state=open]:animate-[fadeIn_.4s_ease] data-[state=closed]:animate-[fadeOut_.2s_ease-in_forwards]",
          overlayClassName
        )}
      />
      <DialogPrimitive.Content
        data-lenis-prevent
        className={cn(
          "fixed left-1/2 top-1/2 z-[71] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 border border-alabaster/10 bg-obsidian-2 p-8 shadow-2xl outline-none data-[state=open]:animate-[dialogIn_.45s_var(--ease-luxe)] data-[state=closed]:animate-[dialogOut_.2s_ease-in_forwards]",
          className
        )}
        {...props}
        ref={originFromLastPress}
      >
        {children}
        {!hideClose && (
          <DialogPrimitive.Close className="absolute right-4 top-4 grid size-10 place-items-center text-stone transition-colors hover:text-champagne">
            <X className="size-5" strokeWidth={1.25} />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
