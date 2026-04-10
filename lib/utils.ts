import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDate(value: string | null | undefined) {
  if (!value) {
    return "TBA";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatCompactDate(value: string | null | undefined) {
  if (!value) {
    return "TBA";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatCrore(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) {
    return "TBA";
  }

  return `${value.toFixed(value >= 100 ? 0 : 2)} Cr`;
}

function hasNumericValue(value: string) {
  return /\d/.test(value);
}

export function formatPriceBand(min: number | null | undefined, max: number | null | undefined, raw?: string | null) {
  if (min != null && max != null) {
    if (min === max) {
      return `Rs ${min}`;
    }
    return `Rs ${min} - ${max}`;
  }

  if (!raw) {
    return "TBA";
  }

  return hasNumericValue(raw) ? raw : "TBA";
}
