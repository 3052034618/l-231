import { useRef, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { cn } from '@/lib/utils'
import { Download, Copy, Check } from 'lucide-react'

interface QRCodeDisplayProps {
  value: string
  size?: number
  includeMargin?: boolean
  bgColor?: string
  fgColor?: string
  level?: 'L' | 'M' | 'Q' | 'H'
  title?: string
  description?: string
  showActions?: boolean
  className?: string
}

export default function QRCodeDisplay({
  value,
  size = 200,
  includeMargin = true,
  bgColor = '#ffffff',
  fgColor = '#000000',
  level = 'M',
  title,
  description,
  showActions = true,
  className,
}: QRCodeDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)

  const handleDownload = () => {
    const canvas = containerRef.current?.querySelector('canvas')
    if (canvas) {
      const link = document.createElement('a')
      link.download = `qrcode-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    }
  }

  const handleCopyValue = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('复制失败:', err)
    }
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800',
        className
      )}
    >
      {title && (
        <h3 className="mb-1 text-lg font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </h3>
      )}
      {description && (
        <p className="mb-4 text-center text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}

      <div
        ref={containerRef}
        className="rounded-xl bg-white p-3 shadow-inner"
        style={{ backgroundColor: bgColor }}
      >
        <QRCodeCanvas
          value={value}
          size={size}
          level={level}
          includeMargin={includeMargin}
          bgColor={bgColor}
          fgColor={fgColor}
        />
      </div>

      {showActions && (
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
          >
            <Download className="h-4 w-4" />
            下载
          </button>
          <button
            onClick={handleCopyValue}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-green-500" />
                已复制
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                复制链接
              </>
            )}
          </button>
        </div>
      )}

      {value && (
        <p className="mt-3 max-w-[250px] truncate text-center text-xs text-gray-400">
          {value}
        </p>
      )}
    </div>
  )
}
