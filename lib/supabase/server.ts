/**
 * Server-only Supabase client — uses service role key, never import in client components.
 */

import "server-only";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const rawServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_SERVICE_ROLE_KEY =
  rawServiceKey && rawServiceKey !== "your-supabase-service-role-key"
    ? rawServiceKey
    : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "";

// Ensures these values are defined at startup in production.
if (process.env.NODE_ENV === "production" && (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY)) {
  throw new Error("Missing Supabase server env vars");
}

export const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

/** Summarize Supabase/PostgREST errors cleanly without dumping raw HTML error pages (e.g. Cloudflare 526). */
export function formatSupabaseError(error: unknown): string {
  if (!error) return "Unknown error";

  let rawMessage = "";
  if (typeof error === "string") {
    rawMessage = error;
  } else if (error instanceof Error) {
    rawMessage =
      error.cause instanceof Error
        ? `${error.message} (${error.cause.message})`
        : error.message;
  } else if (typeof error === "object") {
    const errObj = error as Record<string, unknown>;
    if (typeof errObj.message === "string" && errObj.message.trim().length > 0) {
      rawMessage = errObj.message;
    } else {
      const parts = [errObj.code, errObj.details, errObj.hint]
        .filter((v): v is string => typeof v === "string" && v.trim().length > 0);
      rawMessage = parts.length > 0 ? parts.join(" | ") : JSON.stringify(error);
    }
  } else {
    rawMessage = String(error);
  }

  if (rawMessage.includes("<!DOCTYPE html") || rawMessage.includes("<html")) {
    const titleMatch = rawMessage.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch?.[1]?.trim() ?? "HTML error response";
    return rawMessage.includes("hibernation-pool")
      ? `${title} (Supabase project is paused/hibernating — restore it in the Supabase Dashboard)`
      : title;
  }

  return rawMessage.length > 300 ? `${rawMessage.slice(0, 300)}...` : rawMessage;
}
