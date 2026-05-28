"use client";

import { XIcon, WarningIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  variant?: "default" | "destructive";
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
  variant = "default",
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  const handleConfirm = async () => {
    try {
      await onConfirm();
    } catch (err) {
      console.error("Error in confirmation action:", err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <div
        onClick={() => !isLoading && onClose()}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Box */}
      <div className="relative z-10 w-full max-w-md bg-zinc-950 border border-white/10 rounded-2xl p-6 text-white shadow-2xl animate-in fade-in-50 zoom-in-95 duration-200">
        {/* Close Button */}
        {!isLoading && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer"
            aria-label="Close"
          >
            <XIcon size={18} />
          </button>
        )}

        {/* Content */}
        <div className="flex flex-col items-center text-center mt-2">
          {variant === "destructive" && (
            <div className="size-12 bg-destructive/10 border border-destructive/20 rounded-full flex items-center justify-center mb-4">
              <WarningIcon size={24} className="text-destructive animate-pulse" />
            </div>
          )}

          <h3 className="text-lg font-bold tracking-tight">{title}</h3>
          <p className="text-xs text-white/50 mt-2 max-w-xs leading-relaxed">
            {description}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          <Button
            onClick={onClose}
            disabled={isLoading}
            variant="outline"
            className="flex-grow bg-white text-black rounded-xl text-xs font-semibold py-5 cursor-pointer"
          >
            {cancelText}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading}
            className={`flex-grow rounded-xl text-xs font-bold py-5 cursor-pointer ${
              variant === "destructive"
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {isLoading ? "Processing..." : confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
