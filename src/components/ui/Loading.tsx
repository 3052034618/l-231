import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

type LoadingType = 'spinner' | 'skeleton' | 'pulse' | 'dots'

interface LoadingProps {
  type?: LoadingType
  size?: 'sm' | 'md' | 'lg'
  text?: string
  fullScreen?: boolean
  className?: string
}

const sizeClasses = {
  sm: {
    spinner: 'h-4 w-4 border-2',
    dots: 'gap-1',
    dot: 'h-1.5 w-1.5',
    text: 'text-sm',
  },
  md: {
    spinner: 'h-8 w-8 border-3',
    dots: 'gap-1.5',
    dot: 'h-2 w-2',
    text: 'text-base',
  },
  lg: {
    spinner: 'h-12 w-12 border-4',
    dots: 'gap-2',
    dot: 'h-3 w-3',
    text: 'text-lg',
  },
}

export default function Loading({
  type = 'spinner',
  size = 'md',
  text,
  fullScreen = false,
  className,
}: LoadingProps) {
  const sizeConfig = sizeClasses[size]

  const content = (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        fullScreen && 'h-screen w-screen',
        !fullScreen && 'h-full w-full py-12',
        className
      )}
    >
      {type === 'spinner' && (
        <Loader2
          className={cn(
            'animate-spin text-primary-500',
            sizeConfig.spinner
          )}
        />
      )}

      {type === 'dots' && (
        <div className={cn('flex items-center', sizeConfig.dots)}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                'rounded-full bg-primary-500 animate-bounce',
                sizeConfig.dot
              )}
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      )}

      {type === 'pulse' && (
        <div
          className={cn(
            'rounded-full bg-primary-500 animate-ping',
            sizeConfig.dot
          )}
        />
      )}

      {type === 'skeleton' && (
        <div className="w-full max-w-md space-y-3">
          <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-4 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        </div>
      )}

      {text && (
        <span
          className={cn(
            'font-medium text-gray-500 dark:text-gray-400',
            sizeConfig.text
          )}
        >
          {text}
        </span>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        {content}
      </div>
    )
  }

  return content
}
