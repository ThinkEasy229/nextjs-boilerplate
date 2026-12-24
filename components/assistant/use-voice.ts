"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * Minimal typings for the Web Speech API, which ships in browsers but is not in
 * the default TypeScript DOM lib. We only declare what we use.
 */
interface SpeechRecognitionResultLike {
  0: { transcript: string }
  isFinal: boolean
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>
}
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: SpeechRecognitionEventLike) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export interface UseVoiceOptions {
  /** Called with the final transcript when the user finishes speaking. */
  onFinalTranscript: (text: string) => void
}

/**
 * Wraps speech-to-text (dictation) and text-to-speech (spoken replies) using
 * built-in browser APIs. No external service or key required. Everything
 * degrades gracefully when the browser lacks support.
 */
export function useVoice({ onFinalTranscript }: UseVoiceOptions) {
  const [sttSupported, setSttSupported] = useState(false)
  const [ttsSupported, setTtsSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  // Keep the latest callback without re-creating the recognition instance.
  const onFinalRef = useRef(onFinalTranscript)
  onFinalRef.current = onFinalTranscript

  useEffect(() => {
    setSttSupported(getRecognitionCtor() !== null)
    setTtsSupported(typeof window !== "undefined" && "speechSynthesis" in window)
    return () => {
      recognitionRef.current?.abort()
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const startListening = useCallback(() => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) return

    // Stop any in-progress speech so the mic doesn't capture the assistant.
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
    }

    const recognition = new Ctor()
    recognition.lang = "en-US"
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (e) => {
      const result = e.results[e.results.length - 1]
      const transcript = result?.[0]?.transcript?.trim()
      if (transcript) onFinalRef.current(transcript)
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)

    recognitionRef.current = recognition
    setListening(true)
    recognition.start()
  }, [])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setListening(false)
  }, [])

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return
      const clean = text.trim()
      if (!clean) return
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(clean)
      utterance.lang = "en-US"
      utterance.rate = 1.02
      utterance.onstart = () => setSpeaking(true)
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      window.speechSynthesis.speak(utterance)
    },
    [],
  )

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel()
    }
    setSpeaking(false)
  }, [])

  return { sttSupported, ttsSupported, listening, speaking, startListening, stopListening, speak, stopSpeaking }
}
