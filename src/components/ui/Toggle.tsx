import React from "react";
import { cn } from "../../lib/utils";

type ToggleSize = "sm" | "md" | "lg";

interface ToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  size?: ToggleSize;
}

const sizeStyles: Record<ToggleSize, { track: string; thumb: string; translate: string }> = {
  sm: { track: "h-5 w-9", thumb: "h-3.5 w-3.5", translate: "translate-x-4" },
  md: { track: "h-6 w-11", thumb: "h-4 w-4", translate: "translate-x-5" },
  lg: { track: "h-7 w-14", thumb: "h-5 w-5", translate: "translate-x-7" },
};

const thumbSizes: Record<ToggleSize, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
  ({ checked = false, onChange, label, size = "md", className, disabled, ...props }, ref) => {
    const s = sizeStyles[size];

    return (
      <label className={cn("inline-flex items-center gap-2", disabled && "cursor-not-allowed opacity-50")}>
        <button
          ref={ref}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onChange?.(!checked)}
          className={cn(
            "relative inline-flex shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20",
            s.track,
            checked
              ? "bg-blue-600 dark:bg-blue-500"
              : "bg-gray-300 dark:bg-gray-600"
          )}
          {...props}
        >
          <span
            className={cn(
              "pointer-events-none inline-block rounded-full bg-white shadow-sm transition-transform",
              thumbSizes[size],
              checked ? cn("translate-x-5", s.translate.replace("translate-x-", "translate-x-")) : "translate-x-0.5",
              `mt-[${size === "sm" ? "3px" : size === "md" ? "4px" : "5px"}]`
            )}
            style={{
              transform: checked
                ? `translateX(${size === "sm" ? "16px" : size === "md" ? "20px" : "28px"})`
                : "translateX(2px)",
              marginTop: size === "sm" ? "3px" : size === "md" ? "4px" : "5px",
            }}
          />
        </button>
        {label && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
          </span>
        )}
      </label>
    );
  }
);

Toggle.displayName = "Toggle";

export default Toggle;
