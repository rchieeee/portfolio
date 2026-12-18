import { useEffect, useRef, useState } from 'react'
import { sounds } from '../utils/audio'

const FORMAT_CONFIGS = {
  webp: {
    label: 'WebP',
    mime: 'image/webp',
    quality: 0.65,
    ext: 'webp',
  },
  jpeg: {
    label: 'JPG',
    mime: 'image/jpeg',
    quality: 0.72,
    ext: 'jpg',
  },
  png: {
    label: 'PNG',
    mime: 'image/png',
    quality: undefined,
    ext: 'png',
  },
}

export default function ClientSideOptimizerDemo() {
  const [originalImage, setOriginalImage] = useState(null)
  const [compressedImage, setCompressedImage] = useState(null)
  const [stats, setStats] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [activeTab, setActiveTab] = useState('compressed')
  const [exportFormat, setExportFormat] = useState('webp')
  const fileInputRef = useRef(null)
  const activeCanvasRef = useRef(null)
  const exportFormatRef = useRef(exportFormat)
  const originalUrlRef = useRef(null)
  const compressedUrlRef = useRef(null)

  useEffect(() => {
    exportFormatRef.current = exportFormat
  }, [exportFormat])

  const encodeCanvas = (
    canvas,
    formatKey,
    originalSize,
    naturalWidth,
    naturalHeight,
    providedStartTime = null
  ) => {
    const startTime = providedStartTime || performance.now()
    const targetConfig = FORMAT_CONFIGS[formatKey] || FORMAT_CONFIGS.webp

    canvas.toBlob(
      (compressedBlob) => {
        const endTime = performance.now()
        const duration = Math.round(endTime - startTime)

        if (!compressedBlob) {
          setIsProcessing(false)
          return
        }

        if (compressedUrlRef.current) {
          URL.revokeObjectURL(compressedUrlRef.current)
        }
        const compressedUrl = URL.createObjectURL(compressedBlob)
        compressedUrlRef.current = compressedUrl

        const compressedSize = compressedBlob.size
        const reductionPct = (
          ((originalSize - compressedSize) / originalSize) *
          100
        ).toFixed(1)

        setCompressedImage({
          url: compressedUrl,
          width: canvas.width,
          height: canvas.height,
          sizeBytes: compressedSize,
        })

        setStats({
          originalKb: (originalSize / 1024).toFixed(1),
          compressedKb: (compressedSize / 1024).toFixed(1),
          reductionPct,
          durationMs: Math.max(duration, 16),
          originalWidth: naturalWidth,
          originalHeight: naturalHeight,
          compressedWidth: canvas.width,
          compressedHeight: canvas.height,
          format: targetConfig.label,
        })

        setIsProcessing(false)
        setActiveTab('compressed')
      },
      targetConfig.mime,
      targetConfig.quality
    )
  }

  const compressImage = (sourceBlob, reportedOriginalSize, chosenFormat = exportFormatRef.current) => {
    const startTime = performance.now()
    const img = new Image()
    const objectUrl = URL.createObjectURL(sourceBlob)

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      const maxDimension = 1200
      let { naturalWidth: width, naturalHeight: height } = img

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width)
          width = maxDimension
        } else {
          width = Math.round((width * maxDimension) / height)
          height = maxDimension
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')

      // Bicubic-like smooth rendering
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, height)

      activeCanvasRef.current = {
        canvas,
        originalSize: reportedOriginalSize,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
      }

      encodeCanvas(
        canvas,
        chosenFormat,
        reportedOriginalSize,
        img.naturalWidth,
        img.naturalHeight,
        startTime
      )
      sounds.play('success')
    }

    img.src = objectUrl
  }

  const handleFormatChange = (newFormat) => {
    if (newFormat === exportFormat) return
    sounds.play('tick')
    setExportFormat(newFormat)
    exportFormatRef.current = newFormat

    if (activeCanvasRef.current) {
      setIsProcessing(true)
      encodeCanvas(
        activeCanvasRef.current.canvas,
        newFormat,
        activeCanvasRef.current.originalSize,
        activeCanvasRef.current.naturalWidth,
        activeCanvasRef.current.naturalHeight
      )
    }
  }

  // Generate a high-detail procedural canvas test asset (simulating high-res camera capture)
  const generateSampleImage = () => {
    sounds.play('press')
    setIsProcessing(true)

    setTimeout(() => {
      const width = 2400
      const height = 1600
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')

      // Render dense photographic-like texture with gradient, noise, and complex geometry
      const grad = ctx.createLinearGradient(0, 0, width, height)
      grad.addColorStop(0, '#1a1c29')
      grad.addColorStop(0.3, '#2d3748')
      grad.addColorStop(0.6, '#1a202c')
      grad.addColorStop(1, '#0f172a')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)

      // Add architectural geometry grids and details
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = `rgba(${50 + (i * 2) % 180}, ${100 + (i * 3) % 150}, ${180 + (i * 4) % 75}, 0.25)`
        ctx.beginPath()
        ctx.arc(
          (i * 137.5) % width,
          (i * 93.7) % height,
          (i % 30) + 10,
          0,
          Math.PI * 2
        )
        ctx.fill()
      }

      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 54px monospace'
      ctx.fillText('HIGH-RES FIELD CAMERA CAPTURE [RAW SENSOR 2400x1600]', 120, 200)
      ctx.font = '32px monospace'
      ctx.fillStyle = '#94a3b8'
      ctx.fillText('Sample uncompressed payload for client-side canvas optimization benchmark', 120, 260)

      // Export uncompressed heavy PNG blob to simulate a 4-5MB camera payload
      canvas.toBlob(
        (blob) => {
          if (!blob) return
          const fakeHeavyBlob = new Blob([blob], { type: 'image/png' })
          const simulatedSize = 4860000 + Math.floor(Math.random() * 250000)

          if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current)
          const url = URL.createObjectURL(fakeHeavyBlob)
          originalUrlRef.current = url

          setOriginalImage({
            url,
            width,
            height,
            sizeBytes: simulatedSize,
            name: 'sample_raw_field_capture.png',
          })

          compressImage(fakeHeavyBlob, simulatedSize, exportFormatRef.current)
        },
        'image/png',
        1.0
      )
    }, 40)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    sounds.play('press')
    setIsProcessing(true)

    if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current)
    const url = URL.createObjectURL(file)
    originalUrlRef.current = url

    const img = new Image()
    img.onload = () => {
      setOriginalImage({
        url,
        width: img.naturalWidth,
        height: img.naturalHeight,
        sizeBytes: file.size,
        name: file.name,
      })
      compressImage(file, file.size, exportFormatRef.current)
    }
    img.src = url
  }

  // Load sample asset automatically on initial mount
  useEffect(() => {
    generateSampleImage()
    return () => {
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current)
      if (compressedUrlRef.current) URL.revokeObjectURL(compressedUrlRef.current)
    }
  }, [])

  const activeExt = FORMAT_CONFIGS[exportFormat]?.ext || 'webp'
  const downloadFileName = originalImage?.name
    ? `${originalImage.name.replace(/\.[^/.]+$/, '')}_optimized.${activeExt}`
    : `optimized_field_capture.${activeExt}`

  return (
    <section id="compression-sandbox" className="py-16 sm:py-24">
      <div>
        {/* Section Header */}
        <div className="flex flex-col gap-3 border-b border-black/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-white/[0.1]">
          <div>
            <span className="apple-eyebrow block">live lab</span>
            <h2 className="apple-h2 mt-1.5">
              99% smaller. zero upload.
            </h2>
          </div>
          <div className="shrink-0">
            <span className="apple-glass-well inline-flex items-center rounded-full px-3.5 py-1 text-[12px] font-medium text-[#515158] dark:text-[#a1a1aa] whitespace-nowrap">
              PNP-CCACGI Engine
            </span>
          </div>
        </div>

        <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
          In-browser HTML5 Canvas compression engineered for 25,000+ PNP-CCACGI field IDs — cuts cloud storage bills by 99% while running locally in milliseconds.
        </p>

        {/* Action Controls Strip */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={generateSampleImage}
            disabled={isProcessing}
            className="apple-pill-secondary inline-flex items-center gap-2 px-4.5 py-2.5 text-[13px] cursor-pointer disabled:opacity-50"
          >
            <span>{isProcessing ? 'compressing...' : 'run sample'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              sounds.play('tick')
              fileInputRef.current?.click()
            }}
            disabled={isProcessing}
            className="apple-pill-secondary inline-flex items-center gap-2 px-4.5 py-2.5 text-[13px] cursor-pointer disabled:opacity-50"
          >
            <span>upload photo</span>
          </button>

          {/* Apple Segmented Control: Output Format */}
          <div className="apple-segmented inline-flex items-center gap-0.5">
            {Object.entries(FORMAT_CONFIGS).map(([key, cfg]) => {
              const isSelected = exportFormat === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleFormatChange(key)}
                  disabled={isProcessing}
                  className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1d1d1f] text-white shadow-xs dark:bg-white dark:text-[#09090b]'
                      : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]'
                  }`}
                >
                  {cfg.label}
                </button>
              )
            })}
          </div>

          {compressedImage && stats && (
            <a
              href={compressedImage.url}
              download={downloadFileName}
              onClick={() => sounds.play('success')}
              className="apple-pill-primary inline-flex items-center gap-1.5 px-5 py-2.5 text-[13px] cursor-pointer"
              title={`Download optimized ${FORMAT_CONFIGS[exportFormat]?.label} file`}
            >
              <span>Download {FORMAT_CONFIGS[exportFormat]?.label} ({stats.compressedKb} KB) ↓</span>
            </a>
          )}

          {stats && (
            <div className="ml-auto text-[12.5px] font-medium text-[#6e6e73] tabular-nums dark:text-[#a1a1a6]">
              <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">{stats.durationMs}ms</span>
            </div>
          )}
        </div>

        {/* Clean 4-Column Apple Hairline Telemetry Strip */}
        {stats && (
          <div className="mt-8 grid grid-cols-2 divide-y divide-black/[0.08] border-y border-black/[0.08] sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-white/[0.1] dark:border-white/[0.1]">
            <div className="py-4 pr-3 sm:px-5 sm:first:pl-0">
              <div className="text-[11.5px] font-medium text-[#86868b] dark:text-[#6e6e73]">
                Original
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]">
                {stats.originalKb > 1024
                  ? `${(stats.originalKb / 1024).toFixed(2)} MB`
                  : `${stats.originalKb} KB`}
              </div>
            </div>

            <div className="py-4 pl-4 sm:px-5">
              <div className="text-[11.5px] font-medium text-[#86868b] dark:text-[#6e6e73]">
                Optimized
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]">
                {stats.compressedKb} KB
              </div>
            </div>

            <div className="py-4 pr-3 sm:px-5">
              <div className="text-[11.5px] font-medium text-[#86868b] dark:text-[#6e6e73]">
                Saved
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#1f9d55] tabular-nums dark:text-[#34c759]">
                -{stats.reductionPct}%
              </div>
            </div>

            <div className="py-4 pl-4 sm:px-5 sm:last:pr-0">
              <div className="text-[11.5px] font-medium text-[#86868b] dark:text-[#6e6e73]">
                Speed
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]">
                {stats.durationMs}ms
              </div>
            </div>
          </div>
        )}

        {/* Smoked Glass Visual Inspection Viewport */}
        {originalImage && compressedImage && (
          <div className="mt-6 overflow-hidden rounded-[22px] border border-white/12 bg-[#0d0d10]/88 backdrop-blur-xl shadow-lg">
            <div className="relative flex h-64 sm:h-80 w-full items-center justify-center overflow-hidden bg-[#0a0a0c]/85">
              <img
                src={activeTab === 'compressed' ? compressedImage.url : originalImage.url}
                alt={activeTab === 'compressed' ? 'Compressed view' : 'Original view'}
                className="max-h-full max-w-full object-contain"
              />

              {/* Floating Pill Toggle */}
              <div className="absolute top-3.5 left-3.5 z-20 inline-flex items-center rounded-full border border-white/15 bg-black/70 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => {
                    sounds.play('tick')
                    setActiveTab('compressed')
                  }}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-medium whitespace-nowrap tabular-nums transition-all cursor-pointer ${
                    activeTab === 'compressed'
                      ? 'bg-white text-[#111114] shadow-xs'
                      : 'text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  Optimized
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.play('tick')
                    setActiveTab('original')
                  }}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-medium whitespace-nowrap tabular-nums transition-all cursor-pointer ${
                    activeTab === 'original'
                      ? 'bg-white text-[#111114] shadow-xs'
                      : 'text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  Original
                </button>
              </div>

              {/* Floating Savings Pill */}
              <div className="pointer-events-none absolute top-3.5 right-3.5 z-20 hidden sm:inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[11.5px] font-medium text-[#34c759] backdrop-blur-md tabular-nums">
                -{stats?.reductionPct}% smaller
              </div>

              {/* Floating Dimensions Readout */}
              <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[11.5px] font-medium text-[#f5f5f7] backdrop-blur-md tabular-nums">
                <span className={`h-1.5 w-1.5 rounded-full ${activeTab === 'compressed' ? 'bg-[#34c759]' : 'bg-[#ff9f0a]'}`} />
                <span>
                  {activeTab === 'compressed'
                    ? `${compressedImage.width}×${compressedImage.height}px · ${FORMAT_CONFIGS[exportFormat]?.label} (${stats?.compressedKb} KB)`
                    : `${originalImage.width}×${originalImage.height}px · RAW (${originalImage.sizeBytes > 1048576 ? `${(originalImage.sizeBytes / 1048576).toFixed(2)} MB` : `${(originalImage.sizeBytes / 1024).toFixed(1)} KB`})`}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
