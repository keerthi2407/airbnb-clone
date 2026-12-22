/**
 * Safely parses JSON request bodies in Next.js 13.2.4 App Router route handlers
 * on Node.js 24+, avoiding the `#state` private field error thrown by
 * `request.json()` / `request.text()`.
 */
export async function safeParseJson<T = any>(
  request: Request
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const rawText = request.body
      ? await new Response(request.body).text()
      : "";
    const data = (rawText ? JSON.parse(rawText) : {}) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Invalid JSON request body." };
  }
}

