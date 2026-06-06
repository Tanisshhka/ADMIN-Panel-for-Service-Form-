import React, { useEffect, useCallback } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/utils";

export const ModalHeader = ({ onClose, className, children, ...props }) => (
  <div
    className={cn(
      "flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700",
      className
    )}
    {...props}
  >
    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{children}</h2>
    {onClose && (
      <button
        onClick={onClose}
        className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
      >
        <X className="h-5 w-5" />
      </button>
    )}
  </div>
);

export const ModalBody = ({ className, children, ...props }) => (
  <div className={cn("px-6 py-4", className)} {...props}>
    {children}
  </div>
);

export const ModalFooter = ({ className, children, ...props }) => (
  <div
    className={cn(
      "flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700",
      className
    )}
    {...props}
  >
    {children}
  </div>
);

const Modal = ({ open, onClose, title, children, footer, className }) => {
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-10 w-full max-w-lg rounded-xl bg-white shadow-2xl dark:bg-gray-800",
          className
        )}
      >
        {title && <ModalHeader onClose={onClose}>{title}</ModalHeader>}
        {children}
        {footer && <ModalFooter>{footer}</ModalFooter>}
      </div>
    </div>,
    document.body
  );
};

export default Modal;

