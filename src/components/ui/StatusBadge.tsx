import { cn } from '@/lib/utils'
import { CheckCircle, XCircle, Clock, AlertCircle, Loader2 } from 'lucide-react'

type StatusType = 'success' | 'error' | 'warning' | 'info' | 'pending' | 'processing'

interface StatusBadgeProps {
  status: StatusType
  text: string
  showIcon?: boolean
  size?: 'sm' | 'md'
  className?: string
}

const statusConfig: Record<
  StatusType,
  {
    bg: string
    text: string
    border: string
    dot: string
    icon: typeof CheckCircle
  }
> = {
  success: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    text: 'text-green-700 dark:text-green-400',
    border: 'border-green-200 dark:border-green-800',
    dot: 'bg-green-500',
    icon: CheckCircle,
  },
  error: {
    bg: 'bg-red-50 dark:bg-red-900/20',
    text: 'text-red-700 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800',
    dot: 'bg-red-500',
    icon: XCircle,
  },
  warning: {
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800',
    dot: 'bg-amber-500',
    icon: AlertCircle,
  },
  info: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    text: 'text-blue-700 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800',
    dot: 'bg-blue-500',
    icon: AlertCircle,
  },
  pending: {
    bg: 'bg-gray-50 dark:bg-gray-800',
    text: 'text-gray-600 dark:text-gray-400',
    border: 'border-gray-200 dark:border-gray-700',
    dot: 'bg-gray-400',
    icon: Clock,
  },
  processing: {
    bg: 'bg-primary-50 dark:bg-primary-900/20',
    text: 'text-primary-700 dark:text-primary-400',
    border: 'border-primary-200 dark:border-primary-800',
    dot: 'bg-primary-500',
    icon: Loader2,
  },
}

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
}

export default function StatusBadge({
  status,
  text,
  showIcon = false,
  size = 'md',
  className,
}: StatusBadgeProps) {
  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        config.bg,
        config.text,
        config.border,
        sizeClasses[size],
        className
      )}
    >
      <span className={cn('h-2 w-2 rounded-full', config.dot)} />
      {showIcon && <Icon className={cn('h-3.5 w-3.5', status === 'processing' && 'animate-spin')} />}
      {text}
    </span>
  )
}
