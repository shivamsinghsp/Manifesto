"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import { Terminal } from "lucide-react"
import { OPEN_PALETTE_EVENT } from "./events"

// cmdk + search data load only the first time the palette is opened.
const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false })

function getTriggerElement(event: Event): HTMLElement | null {
  if (event instanceof CustomEvent && event.detail instanceof HTMLElement) {
    return event.detail
  }
  return document.activeElement instanceof HTMLElement ? document.activeElement : null
}

/** Listens for Ctrl/Cmd+K (or the trigger button) and mounts the palette on first use. */
export function LazyCommandPalette() {
  const [loaded, setLoaded] = useState(false)
  const initialReturnFocus = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (loaded) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        initialReturnFocus.current =
          document.activeElement instanceof HTMLElement ? document.activeElement : null
        setLoaded(true)
      }
    }
    const onOpen = (e: Event) => {
      initialReturnFocus.current = getTriggerElement(e)
      setLoaded(true)
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen)
    }
  }, [loaded])
  return loaded ? (
    <CommandPalette defaultOpen initialReturnFocus={initialReturnFocus.current} />
  ) : null
}

/** Button that opens the palette (shows the right shortcut for the platform). */
export function CommandTrigger({ className }: { className?: string }) {
  const [mac, setMac] = useState(false)
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), [])
  return (
    <button
      type="button"
      onClick={(e) =>
        window.dispatchEvent(new CustomEvent(OPEN_PALETTE_EVENT, { detail: e.currentTarget }))
      }
      aria-label="Open command palette"
      aria-keyshortcuts="Control+K Meta+K"
      className={className}
    >
      <Terminal className="h-4 w-4" aria-hidden="true" />
      <span className="hidden lg:inline">Search</span>
      <kbd className="hidden rounded border border-border px-1.5 font-mono text-xs text-text-tertiary sm:inline">
        {mac ? "⌘K" : "Ctrl K"}
      </kbd>
    </button>
  )
}
