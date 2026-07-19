// supabase-js falls back to JSON.stringify(err) when an Auth API error response
// doesn't carry a msg/message/error_description/error field (e.g. a transient
// network blip or an edge block returning an empty body). That surfaces to users
// as a literal "{}" instead of a readable message, so treat JSON-shaped messages
// as unusable and fall back to something readable.
export function getAuthErrorMessage(
  error: { message?: string } | null | undefined,
  fallback = "Something went wrong. Please try again.",
): string {
  const message = error?.message?.trim();
  if (!message || message.startsWith("{") || message.startsWith("[")) {
    return fallback;
  }
  return message;
}
