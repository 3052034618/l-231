import { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import {
  Inbox,
  Search,
  FileQuestion,
  AlertCircle,
  Ban,
  WifiOff,
} from 'lucide-react'

type EmptyType = 'default' | 'search' | 'no-data' | 'error' | 'permission' | 'offline'

interface EmptyProps {
  type?: EmptyType
  title?: string
  description?: string
  icon?: React.ElementType
  action?: ReactNode
  className?: string
}

const emptyConfig: Record<
  EmptyType,
  {
    icon: typeof Inbox
    iconColor: string
    defaultTitle: string
    defaultDescription: string
  }
> = {
  default: {
    icon: Inbox,
    iconColor: 'text-gray-400',
    defaultTitle: '暂无数据',
    defaultDescription: '这里还没有内容，添加一些数据开始使用吧',
  },
  search: {
    icon: Search,
    iconColor: 'text-gray-400',
    defaultTitle: '未找到相关内容',
    defaultDescription: '尝试使用其他关键词搜索',
  },
  'no-data': {
    icon: FileQuestion,
    iconColor: 'text-gray-400',
    defaultTitle: '数据为空',
    defaultDescription: '当前筛选条件下没有数据',
  },
  error: {
    icon: AlertCircle,
    iconColor: 'text-red-400',
    defaultTitle: '加载失败',
    defaultDescription: '数据加载出现问题，请稍后重试',
  },
  permission: {
    icon: Ban,
    iconColor: 'text-amber-400',
    defaultTitle: '无访问权限',
    defaultDescription: '您没有权限访问此内容，请联系管理员',
  },
  offline: {
    icon: WifiOff,
    iconColor: 'text-gray-400',
    defaultTitle: '网络连接失败',
    defaultDescription: '请检查网络连接后重试',
  },
}

export default function Empty({
  type = 'default',
  title,
  description,
  icon: CustomIcon,
  action,
  className,
}: EmptyProps) {
  const config = emptyConfig[type]
  const Icon = CustomIcon || config.icon

  return (
    <div
      className={cn(
        'flex h-full min-h-[200px] flex-col items-center justify-center py-12 text-center',
        className
      )}
    >
      <div
        className={cn(
          'mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800'
        )}
      >
        <Icon className={cn('h-8 w-8', config.iconColor)} />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
        {title || config.defaultTitle}
      </h3>
      <p className="mb-6 max-w-sm text-sm text-gray-500 dark:text-gray-400">
        {description || config.defaultDescription}
      </p>
      {action && <div>{action}</div>}
    </div>
  )
}
