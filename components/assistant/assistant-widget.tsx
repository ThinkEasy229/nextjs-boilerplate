"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Loader2, Mic, MessageCircle, Send, Sparkles, Volume2, VolumeX, X } from "lucide-react"
import { usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { OPEN_ASSISTANT_EVENT, type OpenAssistantDetail } from "./open-assistant"
import { useVoice } from "./use-voice"

/** Pull the plain text out of a UI message's parts for display and speech. */
function messageText(parts: { type: string; text?: string }[]): string {
  return parts
    .filter((p) => p.type === "text" && typeof p.text === "string")
    .map((p) => p.text as string)
    .join("")
}

const SUGGESTIONS = [
  "What campaign packages do you offer?",
  "How do I become a Brand Ambassador?",
  "What do I need to apply?",
]

export function AssistantWidget() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [voiceReplies, setVoiceReplies] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const spokenIdsRef = useRef<Set<string>>(new Set())

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/assistant" }),
  })

  const { sttSupported, ttsSupported, listening, speaking, startListening, stopListening, speak, stopSpeaking } =
    useVoice({
      onFinalTranscript: (text) => {
        // Dictation goes straight out as a message.
        sendMessage({ text })
        setInput("")
      },
    })

  const busy = status === "submitted" || status === "streaming"

  const submit = useCallback(
    (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || busy) return
      sendMessage({ text: trimmed })
      setInput("")
    },
    [busy, sendMessage],
  )

  // Open-from-anywhere: marketing CTAs and the header dispatch a custom event.
  useEffect(() => {
    function onOpen(e: Event) {
      setOpen(true)
      const detail = (e as CustomEvent<OpenAssistantDetail>).detail
      if (detail?.prompt) {
        // Defer so the panel mounts before we send.
        setTimeout(() => submit(detail.prompt as string), 60)
      }
    }
    window.addEventListener(OPEN_ASSISTANT_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, onOpen)
  }, [submit])

  // Keep the transcript pinned to the newest message.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, busy])

  // Speak newly completed assistant messages when voice replies are enabled.
  useEffect(() => {
    if (!voiceReplies || status !== "ready") return
    const last = messages[messages.length - 1]
    if (!last || last.role !== "assistant") return
    if (spokenIdsRef.current.has(last.id)) return
    spokenIdsRef.current.add(last.id)
    speak(messageText(last.parts as { type: string; text?: string }[]))
  }, [messages, status, voiceReplies, speak])

  function toggleVoiceReplies() {
    setVoiceReplies((prev) => {
      if (prev) stopSpeaking()
      return !prev
    })
  }

  // Hide the marketing assistant inside the fullscreen pitch deck so its
  // floating launcher can't overlap the slide navigation controls.
  if (pathname?.startsWith("/presentation")) return null

  return (
    <>
      {/* Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open the Ambassador Assist chat"
          title="Ask Ambassador Assist"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full bg-accent px-3 py-2 text-accent-foreground shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          <span className="text-xs font-semibold">Assist</span>
        </button>
      )}

      {/* Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Ambassador Assist"
          className="fixed bottom-5 right-5 z-50 flex h-[min(600px,calc(100dvh-2.5rem))] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/50 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-accent/15 text-accent">
                <Sparkles className="size-4" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-foreground">Ambassador Assist</p>
                <p className="text-xs text-muted-foreground">Packages, applications & support</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {ttsSupported && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={voiceReplies ? "Turn off spoken replies" : "Turn on spoken replies"}
                  aria-pressed={voiceReplies}
                  onClick={toggleVoiceReplies}
                  className="size-8"
                >
                  {voiceReplies ? (
                    <Volume2 className={cn("size-4", speaking && "animate-pulse text-accent")} aria-hidden="true" />
                  ) : (
                    <VolumeX className="size-4" aria-hidden="true" />
                  )}
                </Button>
              )}
              <Button variant="ghost" size="icon" aria-label="Close chat" onClick={() => setOpen(false)} className="size-8">
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Transcript */}
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground text-pretty">
                  Hi! I&apos;m Ambassador Assist. Ask me about our campaign packages and pricing, how to become a Brand
                  Ambassador, or the status of your application.
                </p>
                <div className="flex flex-col gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => submit(s)}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-left text-sm text-foreground transition-colors hover:border-accent hover:bg-accent/5"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => {
              const text = messageText(message.parts as { type: string; text?: string }[])
              const isUser = message.role === "user"
              // Show a subtle indicator while a tool call is resolving.
              const runningTool =
                !isUser &&
                message.parts.some((p) => p.type.startsWith("tool-") && !text) &&
                message === messages[messages.length - 1] &&
                busy
              return (
                <div key={message.id} className={cn("flex", isUser ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed text-pretty",
                      isUser
                        ? "bg-accent text-accent-foreground"
                        : "bg-secondary text-secondary-foreground",
                    )}
                  >
                    {text || (runningTool ? "Looking that up…" : "")}
                  </div>
                </div>
              )
            })}

            {status === "submitted" && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl bg-secondary px-3.5 py-2.5 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Thinking…
                </div>
              </div>
            )}

            {error && (
              <p className="text-sm text-destructive">Something went wrong. Please try again.</p>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit(input)
            }}
            className="border-t border-border bg-background p-3"
          >
            <div className="flex items-end gap-2">
              {sttSupported && (
                <Button
                  type="button"
                  variant={listening ? "default" : "outline"}
                  size="icon"
                  aria-label={listening ? "Stop listening" : "Speak your question"}
                  aria-pressed={listening}
                  onClick={listening ? stopListening : startListening}
                  className="size-10 shrink-0"
                >
                  <Mic className={cn("size-4", listening && "animate-pulse")} aria-hidden="true" />
                </Button>
              )}
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.preventDefault()
                    submit(input)
                  }
                }}
                rows={1}
                placeholder={listening ? "Listening…" : "Ask about packages, applying, or your status…"}
                className="max-h-28 min-h-10 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Send message"
                disabled={busy || !input.trim()}
                className="size-10 shrink-0"
              >
                <Send className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
