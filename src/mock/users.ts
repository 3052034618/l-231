import type { User } from '@/types';

export interface MockUser extends User {
  username: string;
  password: string;
  phone: string;
  email: string;
  college?: string;
  buildings?: string[];
  createdAt: string;
  updatedAt: string;
}

export const users: MockUser[] = [
  {
    id: '1',
    username: 'student1',
    password: '123456',
    name: '张明',
    role: 'student',
    phone: '13800138001',
    email: 'zhangming@university.edu.cn',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangming',
    college: '计算机学院',
    grade: '2024级',
    studentId: '202401001',
    createdAt: '2024-09-01T08:00:00Z',
    updatedAt: '2024-09-01T08:00:00Z',
  },
  {
    id: '2',
    username: 'counselor1',
    password: '123456',
    name: '李芳',
    role: 'counselor',
    phone: '13800138002',
    email: 'lifang@university.edu.cn',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lifang',
    buildings: ['1号楼', '2号楼'],
    createdAt: '2022-08-15T09:00:00Z',
    updatedAt: '2023-06-20T10:30:00Z',
  },
  {
    id: '3',
    username: 'dormadmin1',
    password: '123456',
    name: '王建国',
    role: 'dorm_admin',
    phone: '13800138003',
    email: 'wangjianguo@university.edu.cn',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangjianguo',
    createdAt: '2020-03-10T08:30:00Z',
    updatedAt: '2024-01-15T14:20:00Z',
  },
  {
    id: '4',
    username: 'admin1',
    password: '123456',
    name: '赵伟',
    role: 'admin',
    phone: '13800138004',
    email: 'zhaowei@university.edu.cn',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaowei',
    createdAt: '2019-01-01T00:00:00Z',
    updatedAt: '2024-03-10T16:45:00Z',
  },
  {
    id: '5',
    username: 'student2',
    password: '123456',
    name: '陈晓华',
    role: 'student',
    phone: '13800138005',
    email: 'chenxiaohua@university.edu.cn',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chenxiaohua',
    college: '计算机学院',
    grade: '2024级',
    studentId: '202401002',
    createdAt: '2024-09-01T08:00:00Z',
    updatedAt: '2024-09-01T08:00:00Z',
  },
  {
    id: 'tech001',
    username: 'tech1',
    password: '123456',
    name: '李师傅',
    role: 'dorm_admin',
    phone: '13800138006',
    email: 'lishifu@university.edu.cn',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lishifu',
    department: '维修组',
    createdAt: '2023-01-01T08:00:00Z',
    updatedAt: '2024-01-01T08:00:00Z',
  },
  {
    id: 'tech002',
    username: 'tech2',
    password: '123456',
    name: '张师傅',
    role: 'dorm_admin',
    phone: '13800138007',
    email: 'zhangshifu@university.edu.cn',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangshifu',
    department: '维修组',
    createdAt: '2023-01-01T08:00:00Z',
    updatedAt: '2024-01-01T08:00:00Z',
  },
  {
    id: 'tech003',
    username: 'tech3',
    password: '123456',
    name: '王师傅',
    role: 'dorm_admin',
    phone: '13800138008',
    email: 'wangshifu@university.edu.cn',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangshifu',
    department: '维修组',
    createdAt: '2023-01-01T08:00:00Z',
    updatedAt: '2024-01-01T08:00:00Z',
  },
];

export default users;
