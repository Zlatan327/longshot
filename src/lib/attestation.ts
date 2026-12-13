function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }
  return value;
}

export function canonicalJson(payload: Record<string, unknown>): string {
  return JSON.stringify(canonicalize(payload));
}

export async function hashPayload(payload: Record<string, unknown>): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error("This browser does not support local hash verification.");
  const bytes = new TextEncoder().encode(canonicalJson(payload));
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function verifyPayloadHash(payload: Record<string, unknown>, expectedHash: string) {
  const computedHash = await hashPayload(payload);
  return { computedHash, matches: computedHash.toLowerCase() === expectedHash.trim().toLowerCase() };
}
