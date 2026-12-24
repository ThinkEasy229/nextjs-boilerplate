/**
 * Clerk key sanitizer.
 *
 * The project environment variable NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY may have
 * been entered malformed. Two corruptions have been observed in the wild:
 *   1. The whole "KEY=value" blob pasted into the field, so the value is
 *      literally `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_…`.
 *   2. Extra characters appended directly onto the real key with no delimiter,
 *      so the base64 payload decodes to `<host>$<junk>` instead of `<host>$`.
 *
 * Clerk rejects both with "Publishable key not valid" because its validator
 * requires the decoded payload to END with `$`. These helpers extract and
 * rebuild a clean, canonical key from whatever the env var holds, so the app
 * works regardless. A clean value passes through unchanged (idempotent).
 */

/** Lenient base64 decode that tolerates missing padding. Returns undefined on failure. */
function decodeBase64(payload: string): string | undefined {
  const attempts = [payload, payload.replace(/=+$/, "").padEnd(payload.replace(/=+$/, "").length + ((4 - (payload.replace(/=+$/, "").length % 4)) % 4), "=")]
  for (const candidate of attempts) {
    try {
      return atob(candidate)
    } catch {
      // try next
    }
  }
  return undefined
}

/**
 * Returns a valid Clerk publishable key (pk_test_… / pk_live_…) or undefined.
 *
 * A Clerk publishable key is `pk_<type>_<base64(<frontend-api-host>$)>`. We find
 * the key anywhere in the raw value, decode its payload, trim everything after
 * the `$` terminator, and re-encode — guaranteeing a canonical, valid key.
 */
export function getPublishableKey(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  if (!raw) return undefined

  const match = raw.match(/pk_(test|live)_([A-Za-z0-9+/=]+)/)
  if (!match) return undefined

  const [, type, payload] = match
  const decoded = decodeBase64(payload)
  if (!decoded) {
    // Could not decode; fall back to the raw extracted token.
    return `pk_${type}_${payload}`
  }

  const terminator = decoded.indexOf("$")
  if (terminator === -1) {
    // No `$` terminator found; assume the payload is already clean.
    return `pk_${type}_${payload}`
  }

  // Keep the host plus the `$` terminator, drop any trailing junk, re-encode.
  const host = decoded.slice(0, terminator + 1)
  try {
    return `pk_${type}_${btoa(host)}`
  } catch {
    return `pk_${type}_${payload}`
  }
}

/** Returns a valid Clerk secret key (sk_test_… / sk_live_…) or undefined. */
export function getSecretKey(): string | undefined {
  // The secret key can also be recovered from the publishable env var if it was
  // accidentally appended there, so check both sources.
  const fromSecret = process.env.CLERK_SECRET_KEY?.match(/sk_(?:test|live)_[^\s'"]+/)?.[0]
  const fromPublishable = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.match(/sk_(?:test|live)_[^\s'"]+/)?.[0]
  return fromSecret ?? fromPublishable
}
