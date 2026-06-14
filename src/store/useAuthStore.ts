import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { users as mockUsers, type MockUser } from '@/mock/users';

type RoleLevel = 1 | 2 | 3 | 4;

const roleLevels: Record<User['role'], RoleLevel> = {
  student: 1,
  counselor: 2,
  dorm_admin: 3,
  admin: 4,
};

interface AuthUser extends User {
  username?: string;
  phone?: string;
  email?: string;
  college?: string;
  buildings?: string[];
}

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (requiredRole: User['role']) => boolean;
  canAccessRoute: (route: string) => boolean;
  getRoleLevel: (role: User['role']) => RoleLevel;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const user = (mockUsers as MockUser[]).find(
          (u) =>
            u.name === username ||
            u.username === username ||
            u.studentId === username ||
            u.id === username
        );

        if (user && password === '123456') {
          const mockUser = user as MockUser;
          const authUser: AuthUser = {
            id: mockUser.id,
            name: mockUser.name,
            role: mockUser.role,
            studentId: mockUser.studentId,
            department: mockUser.college,
            grade: mockUser.grade,
            buildingIds: mockUser.buildings,
            avatar: mockUser.avatar,
            username: mockUser.username,
            phone: mockUser.phone,
            email: mockUser.email,
            college: mockUser.college,
            buildings: mockUser.buildings,
          };
          set({
            currentUser: authUser,
            isAuthenticated: true,
          });
          return true;
        }

        return false;
      },

      logout: () => {
        set({
          currentUser: null,
          isAuthenticated: false,
        });
      },

      hasPermission: (requiredRole: User['role']) => {
        const { currentUser } = get();
        if (!currentUser) return false;

        const userLevel = roleLevels[currentUser.role];
        const requiredLevel = roleLevels[requiredRole];

        return userLevel >= requiredLevel;
      },

      canAccessRoute: (route: string) => {
        const { currentUser, hasPermission } = get();
        if (!currentUser) return false;

        if (currentUser.role === 'admin') {
          return true;
        }

        const routePermissions: Record<string, User['role'][]> = {
          '/dashboard': ['student', 'counselor', 'dorm_admin', 'admin'],
          '/dormitory': ['counselor', 'dorm_admin', 'admin'],
          '/dormitory/manage': ['dorm_admin', 'admin'],
          '/dormitory/allocate': ['counselor', 'dorm_admin', 'admin'],
          '/dormitory/adjust': ['counselor', 'dorm_admin', 'admin'],
          '/dormitory/swap': ['student', 'counselor', 'dorm_admin', 'admin'],
          '/repair': ['student', 'counselor', 'dorm_admin', 'admin'],
          '/repair/my': ['student'],
          '/repair/all': ['dorm_admin', 'admin'],
          '/repair/workers': ['admin'],
          '/inspection': ['counselor', 'dorm_admin', 'admin'],
          '/inspection/records': ['counselor', 'dorm_admin', 'admin'],
          '/inspection/tasks': ['counselor'],
          '/violations': ['counselor', 'dorm_admin', 'admin'],
          '/utility': ['student', 'counselor', 'dorm_admin', 'admin'],
          '/utility/bills': ['student'],
          '/utility/manage': ['dorm_admin', 'admin'],
          '/checkout': ['student', 'counselor', 'dorm_admin', 'admin'],
          '/checkout/apply': ['student'],
          '/checkout/approve': ['dorm_admin', 'admin'],
          '/reports': ['counselor', 'dorm_admin', 'admin'],
          '/reports/occupancy': ['dorm_admin', 'admin'],
          '/reports/repair': ['dorm_admin', 'admin'],
          '/reports/finance': ['admin'],
          '/settings': ['admin'],
          '/settings/users': ['admin'],
          '/settings/buildings': ['admin'],
          '/settings/system': ['admin'],
          '/profile': ['student', 'counselor', 'dorm_admin', 'admin'],
        };

        const allowedRoles = routePermissions[route] || [];
        return allowedRoles.includes(currentUser.role);
      },

      getRoleLevel: (role: User['role']) => roleLevels[role],
    }),
    {
      name: 'auth-storage',
    }
  )
);
