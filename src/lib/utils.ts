import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss");
}

export function formatYears(from?: number | null, to?: number | null): string {
  if (!from) return "";
  if (!to) return `${from}+`;
  if (from === to) return String(from);
  return `${from}–${to}`;
}
