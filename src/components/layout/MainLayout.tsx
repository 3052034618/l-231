import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar, { type UserRole } from './Sidebar'
import Header from './Header'
import { cn } from '@/lib/utils'
import type { User } from '@/types'

interface MainLayoutProps {
  userRole?: User['role']
  userName?: string
  userAvatar?: string
  userDepartment?: string
  onLogout?: () => void
}

export default function MainLayout({
  userRole = 'admin',
  userName = '管理员',
  userAvatar,
  userDepartment = '后勤管理处',
  onLogout,
}: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const userInfo = {
    name: userName,
    avatar: userAvatar,
    role:
      userRole === 'admin'
        ? '系统管理员'
        : userRole === 'dorm_admin'
          ? '宿舍管理员'
          : userRole === 'counselor'
            ? '辅导员'
            : '学生',
    department: userDepartment,
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar
        userRole={userRole}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header user={userInfo} onLogout={onLogout} />

        <main
          className={cn(
            'flex-1 overflow-auto p-4 transition-all duration-300 md:p-6',
            sidebarCollapsed ? 'md:pl-6' : 'md:pl-6'
          )}
        >
          <div className="mx-auto h-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
