// ──────────────────────────────────────────
// @mail-intendant/shared
// Shared types, constants, and utilities
// ──────────────────────────────────────────

// ── Types ────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
  createdAt: Date;
}

export interface Email {
  id: string;
  threadId: string;
  from: string;
  to: string[];
  subject: string;
  snippet: string;
  receivedAt: Date;
  isRead: boolean;
  labels: string[];
}

export interface EmailAccount {
  id: string;
  userId: string;
  provider: "google" | "microsoft";
  email: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
}

// ── Constants ────────────────────────────

export const APP_NAME = "Mail Intendant";

export const EMAIL_PROVIDERS = {
  GOOGLE: "google",
  MICROSOFT: "microsoft",
} as const;

// ── Utilities ────────────────────────────

export function greet(name: string): string {
  return `Hello, ${name}! Welcome to ${APP_NAME}.`;
}

export function formatEmailAddress(name: string | null, email: string): string {
  return name ? `${name} <${email}>` : email;
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + "…";
}
