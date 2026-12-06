"use client";

import { useActionState } from "react";

import type { ActionState } from "@/lib/action-state";
import { initialActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

type ServerAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

export function SubmitButton({
  children,
  className,
  variant = "primary",
  disabled,
  ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "gold" | "ghost" | "danger";
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "btn",
        variant === "primary" && "btn-primary",
        variant === "gold" && "btn-gold",
        variant === "ghost" && "btn-ghost",
        variant === "danger" &&
          "border border-rose-400/30 bg-rose-500/10 text-rose-100 hover:bg-rose-500/20",
        "text-[10px] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function ActionForm({
  action,
  children,
  submitLabel,
  submitIcon,
  pendingLabel,
  className,
  variant = "primary",
  successMessage,
  hideMessage = false,
  buttonClassName,
  submitAriaLabel,
  confirmMessage,
}: {
  action: ServerAction;
  children?: React.ReactNode;
  submitLabel: string;
  submitIcon?: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  variant?: "primary" | "gold" | "ghost" | "danger";
  successMessage?: string;
  hideMessage?: boolean;
  buttonClassName?: string;
  submitAriaLabel?: string;
  /** Pide confirmación antes de enviar. Útil para acciones destructivas. */
  confirmMessage?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);

  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton
          variant={variant}
          className={buttonClassName}
          ariaLabel={submitAriaLabel}
        >
          {submitIcon}
          {pending ? (pendingLabel ?? "Guardando…") : submitLabel}
        </SubmitButton>
        {!hideMessage && state.status !== "idle" && (
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "text-xs",
              state.status === "success" ? "text-gold/90" : "text-rose-200",
            )}
          >
            {state.status === "success"
              ? (state.message ?? successMessage ?? "Guardado.")
              : state.message}
          </p>
        )}
      </div>
    </form>
  );
}
