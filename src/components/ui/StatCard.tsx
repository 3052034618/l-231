import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, LucideIcon } from 'lucide-react'

type ColorVariant = 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'cyan'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: number
  trendLabel?: string
  color?: ColorVariant
  suffix?: string
  prefix?: string
  className?: string
  onClick?: () => void
}

const colorConfig: Record<
  ColorVariant,
  {
    bg: string
    iconBg: string
    iconColor: string
    border: string
  }
> = {
  blue: {
    bg: 'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/10',
    iconBg: 'bg-blue-500',
    iconColor: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800',
  },
  green: {
    bg: 'from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/10',
    iconBg: 'bg-green-500',
    iconColor: 'text-green-600 dark:text-green-400',
    border: 'border-green-200 dark:border-green-800',
  },
  purple: {
    bg: 'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-900/10',
    iconBg: 'bg-purple-500',
    iconColor: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-200 dark:border-purple-800',
  },
  orange: {
    bg: 'from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-900/10',
    iconBg: 'bg-orange-500',
    iconColor: 'text-orange-600 dark:text-orange-400',
    border: 'border-orange-200 dark:border-orange-800',
  },
  red: {
    bg: 'from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-900/10',
    iconBg: 'bg-red-500',
    iconColor: 'text-red-600 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800',
  },
  cyan: {
    bg: 'from-cyan-50 to-cyan-100 dark:from-cyan-900/20 dark:to-cyan-900/10',
    iconBg: 'bg-cyan-500',
    iconColor: 'text-cyan-600 dark:text-cyan-400',
    border: 'border-cyan-200 dark:border-cyan-800',
  },
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel,
  color = 'blue',
  suffix,
  prefix,
  className,
  onClick,
}: StatCardProps) {
  const config = colorConfig[color]

  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 transition-all duration-300 hover:shadow-lg',
        config.bg,
        config.border,
        onClick && 'cursor-pointer hover:-translate-y-1',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <div className="mt-2 flex items-baseline gap-1">
            {prefix && (
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {prefix}
              </span>
            )}
            <span className="text-3xl font-bold text-gray-900 dark:text-gray-100 animate-count-up">
              {value}
            </span>
            {suffix && (
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {suffix}
              </span>
            )}
          </div>
          {trend !== undefined && (
            <div className="mt-2 flex items-center gap-1">
              {trend >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span
                className={cn(
                  'text-sm font-medium',
                  trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                )}
              >
                {trend >= 0 ? '+' : ''}
                {trend}%
              </span>
              {trendLabel && (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {trendLabel}
                </span>
              )}
            </div>
          )}
        </div>
        <div
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-lg transition-transform duration-300 group-hover:scale-110',
            config.iconBg
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>

      <div
        className={cn(
          'absolute -right-4 -bottom-4 h-24 w-24 rounded-full opacity-20 transition-transform duration-300 group-hover:scale-125',
          config.iconBg
        )}
      />
    </div>
  )
}
