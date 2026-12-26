"use client"

import { useEffect } from "react"
import { useThree } from "@react-three/fiber"

/**
 * Listens for `webglcontextlost` and `webglcontextrestored` on R3F's canvas element.
 * Calling `preventDefault()` on `webglcontextlost` allows browser restoration while
 * letting parent containers swap to their 2D/SVG fallback while context is unavailable.
 */
export function WebGLContextMonitor({
  onLost,
  onRestored,
}: {
  onLost: () => void
  onRestored?: () => void
}) {
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    const canvas = gl.domElement
    const handleLost = (e: Event) => {
      e.preventDefault()
      onLost()
    }
    const handleRestored = () => {
      onRestored?.()
    }
    canvas.addEventListener("webglcontextlost", handleLost)
    canvas.addEventListener("webglcontextrestored", handleRestored)
    return () => {
      canvas.removeEventListener("webglcontextlost", handleLost)
      canvas.removeEventListener("webglcontextrestored", handleRestored)
    }
  }, [gl, onLost, onRestored])

  return null
}
