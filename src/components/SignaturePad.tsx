import { useRef, useState, type ChangeEvent, type PointerEvent } from "react"

type SignaturePadProps = {
  onChange: (dataUrl: string) => void
}

async function imageFileToPngDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  try {
    const maxSize = 1200
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))

    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Canvas tidak tersedia")

    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/png")
  } finally {
    bitmap.close()
  }
}

function canvasPoint(canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) {
  const rect = canvas.getBoundingClientRect()
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  }
}

export function SignaturePad({ onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawingRef = useRef(false)
  const hasDrawnRef = useRef(false)
  const [empty, setEmpty] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const context = () => canvasRef.current?.getContext("2d") ?? null

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = context()
    if (!canvas || !ctx) return

    event.currentTarget.setPointerCapture(event.pointerId)
    const point = canvasPoint(canvas, event)
    drawingRef.current = true
    ctx.beginPath()
    ctx.moveTo(point.x, point.y)
  }

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = context()
    if (!canvas || !ctx || !drawingRef.current) return

    const point = canvasPoint(canvas, event)
    ctx.lineTo(point.x, point.y)
    ctx.strokeStyle = "#111827"
    ctx.lineWidth = 2.5
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.stroke()

    if (!hasDrawnRef.current) {
      hasDrawnRef.current = true
      setEmpty(false)
    }
  }

  const end = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!drawingRef.current || !canvas) return

    drawingRef.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (hasDrawnRef.current) {
      onChange(canvas.toDataURL("image/png"))
    }
  }

  const clear = () => {
    const canvas = canvasRef.current
    const ctx = context()
    if (!canvas || !ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    hasDrawnRef.current = false
    setEmpty(true)
    setError(null)
    onChange("")
  }

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ""
    if (!file) return

    setError(null)
    if (!file.type.startsWith("image/")) {
      setError("File harus gambar.")
      return
    }

    try {
      const pngDataUrl = await imageFileToPngDataUrl(file)
      const canvas = canvasRef.current
      const ctx = canvas?.getContext("2d")
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
      hasDrawnRef.current = false
      setEmpty(false)
      onChange(pngDataUrl)
    } catch {
      setError("Gagal membaca gambar. Coba file PNG/JPG lain.")
    }
  }

  return (
    <div className="space-y-2">
      <canvas
        ref={canvasRef}
        width={600}
        height={220}
        aria-label="Area tanda tangan"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className="block h-44 w-full cursor-crosshair touch-none rounded-lg border border-stone-300 bg-white"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-stone-500">
          {empty ? "Goreskan tanda tangan di area putih." : "Tanda tangan terisi."}
        </span>
        <button
          type="button"
          onClick={clear}
          className="cursor-pointer rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50"
        >
          Bersihkan
        </button>
      </div>

      <label className="block text-xs font-semibold text-stone-600">
        Atau upload gambar TTD
        <input
          type="file"
          accept="image/*"
          onChange={(event) => void handleUpload(event)}
          className="mt-1 block w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-600 file:mr-3 file:rounded-md file:border-0 file:bg-stone-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-stone-700"
        />
      </label>
      <p className="text-xs text-stone-500">
        Gambar dikonversi ke PNG base64. Kalau backend minta PNG only, hasil upload tetap PNG.
      </p>
      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  )
}
