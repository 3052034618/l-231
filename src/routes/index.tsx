import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import MainLayout from '@/components/layout/MainLayout';
import type { User } from '@/types';

type RouteConfig = {
  path: string;
  label: string;
  icon?: string;
  roles: User['role'][];
  element?: React.ReactNode;
  children?: RouteConfig[];
};

export const routeConfig: RouteConfig[] = [
  {
    path: '/dashboard',
    label: '首页大屏',
    roles: ['student', 'counselor', 'dorm_admin', 'admin'],
  },
  {
    path: '/allocation',
    label: '宿舍分配',
    roles: ['counselor', 'dorm_admin', 'admin'],
  },
  {
    path: '/checkin',
    label: '入住登记',
    roles: ['student', 'counselor', 'dorm_admin', 'admin'],
  },
  {
    path: '/repair',
    label: '报修服务',
    roles: ['student', 'counselor', 'dorm_admin', 'admin'],
  },
  {
    path: '/inspection',
    label: '查寝管理',
    roles: ['counselor', 'dorm_admin', 'admin'],
  },
  {
    path: '/utility',
    label: '水电计费',
    roles: ['student', 'counselor', 'dorm_admin', 'admin'],
  },
  {
    path: '/checkout',
    label: '毕业退宿',
    roles: ['student', 'counselor', 'dorm_admin', 'admin'],
  },
  {
    path: '/permissions',
    label: '权限管理',
    roles: ['admin'],
  },
  {
    path: '/profile',
    label: '个人中心',
    roles: ['student', 'counselor', 'dorm_admin', 'admin'],
  },
];

export function RequireAuth() {
  const { isAuthenticated, currentUser } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (currentUser) {
    const pathname = location.pathname;
    const route = routeConfig.find((r) => r.path === pathname);

    if (route && !route.roles.includes(currentUser.role)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  const mapRole = (role?: User['role']) => {
    if (role === 'dorm_admin' || role === 'counselor') return 'dorm_manager';
    return role;
  };

  return (
    <MainLayout
      userRole={mapRole(currentUser?.role)}
      userName={currentUser?.name || ''}
      userAvatar={currentUser?.avatar}
      userDepartment={currentUser?.department}
      onLogout={() => useAuthStore.getState().logout()}
    />
  );
}

export function GuestRoute() {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (isAuthenticated) {
    const from = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}

export function getFilteredRoutes(userRole: User['role']) {
  return routeConfig.filter((route) => route.roles.includes(userRole));
}
