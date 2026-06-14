import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import type { User as UserType } from '@/types'
import {
  LayoutDashboard,
  BedDouble,
  UserPlus,
  Wrench,
  ClipboardCheck,
  Zap,
  LogOut,
  Shield,
  User as UserIcon,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

export type UserRole = UserType['role']

interface MenuItem {
  path: string
  label: string
  icon: React.ElementType
  roles: UserRole[]
}

const menuItems: MenuItem[] = [
  {
    path: '/dashboard',
    label: '首页大屏',
    icon: LayoutDashboard,
    roles: ['admin', 'student', 'dorm_admin', 'counselor'],
  },
  {
    path: '/allocation',
    label: '宿舍分配',
    icon: BedDouble,
    roles: ['admin', 'dorm_admin', 'student', 'counselor'],
  },
  {
    path: '/checkin',
    label: '入住登记',
    icon: UserPlus,
    roles: ['admin', 'dorm_admin', 'student', 'counselor'],
  },
  {
    path: '/repair',
    label: '报修服务',
    icon: Wrench,
    roles: ['admin', 'dorm_admin', 'student', 'counselor'],
  },
  {
    path: '/inspection',
    label: '查寝管理',
    icon: ClipboardCheck,
    roles: ['admin', 'dorm_admin', 'counselor'],
  },
  {
    path: '/utility',
    label: '水电计费',
    icon: Zap,
    roles: ['admin', 'dorm_admin', 'student', 'counselor'],
  },
  {
    path: '/checkout',
    label: '毕业退宿',
    icon: LogOut,
    roles: ['admin', 'dorm_admin', 'student', 'counselor'],
  },
  {
    path: '/permissions',
    label: '权限管理',
    icon: Shield,
    roles: ['admin'],
  },
  {
    path: '/profile',
    label: '个人中心',
    icon: UserIcon,
    roles: ['admin', 'student', 'dorm_admin', 'counselor'],
  },
]

interface SidebarProps {
  userRole: UserRole
  collapsed?: boolean
  onToggle?: () => void
}

export default function Sidebar({ userRole, collapsed = false, onToggle }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const filteredMenuItems = menuItems.filter((item) => item.roles.includes(userRole))

  const sidebarContent = (
    <div
      className={cn(
        'flex h-full flex-col bg-gradient-to-b from-primary-900 to-primary-950 text-white transition-all duration-300',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-primary-800 px-4">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500">
              <BedDouble className="h-6 w-6" />
            </div>
            <span className="text-lg font-bold">宿舍管理系统</span>
          </div>
        )}
        {collapsed && (
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500">
            <BedDouble className="h-6 w-6" />
          </div>
        )}
        <button
          onClick={onToggle}
          className="hidden rounded-lg p-2 text-primary-300 transition-colors hover:bg-primary-800 hover:text-white md:block"
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-2 text-primary-300 transition-colors hover:bg-primary-800 hover:text-white md:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                    : 'text-primary-200 hover:bg-primary-800/50 hover:text-white',
                  collapsed && 'justify-center px-2'
                )
              }
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-primary-800 p-4">
        {!collapsed && (
          <div className="rounded-xl bg-primary-800/50 p-4">
            <p className="text-xs text-primary-300">当前角色</p>
            <p className="mt-1 text-sm font-semibold">
              {userRole === 'admin'
                ? '系统管理员'
                : userRole === 'dorm_admin'
                  ? '宿舍管理员'
                  : userRole === 'counselor'
                    ? '辅导员'
                    : '学生'}
            </p>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-primary-600 p-2 text-white shadow-lg md:hidden"
      >
        <Menu className="h-6 w-6" />
      </button>

      <div className="hidden md:block">{sidebarContent}</div>

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 w-64 md:hidden">
            {sidebarContent}
          </div>
        </>
      )}
    </>
  )
}
