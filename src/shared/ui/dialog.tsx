"use client";

import { X } from "lucide-react";
import { Dialog as Primitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogClose = Primitive.Close;

interface DialogContentProps extends ComponentProps<typeof Primitive.Content> {
  title: string;
  description?: string;
  /** `sheet-left` is used for the mobile navigation drawer. */
  variant?: "modal" | "sheet-left";
  hideTitle?: boolean;
  footer?: ReactNode;
}

/**
 * Accessible dialog. On phones the modal becomes a bottom-anchored full-width sheet; from `sm` up it
 * is a centered card. Title is always rendered (visually hidden when `hideTitle`) for screen readers.
 */
export function DialogContent({ className, title, description, variant = "modal", hideTitle, footer, children, ...props }: DialogContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 bg-black/25" />
      <Primitive.Content
        className={cn(
          "bg-surface fixed z-50 flex flex-col outline-none",
          variant === "modal" &&
            "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-3xl sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[90dvh] sm:w-[calc(100vw-2rem)] sm:max-w-[520px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl",
          variant === "sheet-left" && "inset-y-0 left-0 w-[min(20rem,85vw)] rounded-r-3xl",
          className,
        )}
        {...(description ? {} : { "aria-describedby": undefined })}
        {...props}
      >
        <div className={cn("flex items-start justify-between gap-4 px-6 pt-6", hideTitle && "sr-only")}>
          <div>
            <Primitive.Title className="text-heading text-xl font-semibold">{title}</Primitive.Title>
            {description ? <Primitive.Description className="text-body mt-1 text-sm">{description}</Primitive.Description> : null}
          </div>
        </div>
        <Primitive.Close aria-label="Close" className="text-body hover:bg-canvas absolute top-4 right-4 flex size-9 items-center justify-center rounded-full">
          <X className="size-5" />
        </Primitive.Close>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? <div className="border-line flex flex-wrap justify-end gap-3 border-t px-6 py-4">{footer}</div> : null}
      </Primitive.Content>
    </Primitive.Portal>
  );
}
