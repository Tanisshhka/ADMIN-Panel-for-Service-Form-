import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges class names with Tailwind CSS conflict resolution.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a number as currency (INR by default).
 */
export function formatCurrency(amount, currency = "INR", locale = "en-IN") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats a date string or Date object into a readable format.
 */
export function formatDate(date, options = { year: "numeric", month: "short", day: "numeric" }, locale = "en-IN") {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString(locale, options);
}

/**
 * Formats a number with locale-aware separators.
 */
export function formatNumber(num, locale = "en-IN", options) {
  return new Intl.NumberFormat(locale, options).format(num);
}

/**
 * Extracts initials from a full name (max 2 characters).
 */
export function getInitials(name) {
  if (!name || !name.trim()) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

