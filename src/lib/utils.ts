import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Load-shedding resilience helper ─────────────────────────────
// Returns true if the device is likely in a low-connectivity state
export function isLowDataMode(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (navigator as Navigator & { connection?: { effectiveType?: string; saveData?: boolean } }).connection;
  if (!conn) return false;
  return conn.saveData === true || ["slow-2g", "2g"].includes(conn.effectiveType ?? "");
}

// ─── South African phone number normaliser ────────────────────────
export function normaliseZAPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("27") && digits.length === 11) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 10) return `+27${digits.slice(1)}`;
  return phone;
}

// ─── WhatsApp deep-link builder ───────────────────────────────────
export function buildWhatsAppLink(phone: string, message: string): string {
  const normalised = normaliseZAPhone(phone).replace("+", "");
  return `https://wa.me/${normalised}?text=${encodeURIComponent(message)}`;
}

// ─── Load-shedding schedule status ────────────────────────────────
export type LoadSheddingStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export function getLoadSheddingBadgeColour(stage: LoadSheddingStage): string {
  if (stage === 0) return "bg-cc-green text-white";
  if (stage <= 2)  return "bg-yellow-500 text-white";
  if (stage <= 4)  return "bg-cc-orange text-white";
  return "bg-red-600 text-white";
}
