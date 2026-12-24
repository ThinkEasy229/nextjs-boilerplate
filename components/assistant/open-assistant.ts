/**
 * Shared client helper + event contract for opening the site assistant from
 * anywhere (marketing CTAs, header button, etc.). The assistant widget listens
 * for this event, opens itself, and optionally pre-fills a prompt.
 */
export const OPEN_ASSISTANT_EVENT = "think-easy:open-assistant"

export interface OpenAssistantDetail {
  /** Optional message to pre-fill (and auto-send) in the assistant. */
  prompt?: string
}

export function openAssistant(detail: OpenAssistantDetail = {}): void {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent<OpenAssistantDetail>(OPEN_ASSISTANT_EVENT, { detail }))
}
