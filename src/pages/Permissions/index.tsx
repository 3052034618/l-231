import { useState } from 'react';
import {
  Shield,
  Users,
  Settings,
  Award,
  Check,
  X,
  Plus,
  Edit3,
  Trash2,
  Save,
  ChevronDown,
  ChevronUp,
  Gauge,
  Gift,
  Star,
  CheckCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';

type RoleType = 'student' | 'counselor' | 'dorm_admin' | 'admin';

interface Role {
  id: string;
  name: string;
  description: string;
  level: number;
  color: string;
  userCount: number;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
  roles: RoleType[];
}

const roles: Role[] = [
  {
    id: 'student',
    name: '学生',
    description: '普通学生用户，可查看个人信息、提交报修、查看账单等',
    level: 1,
    color: 'bg-blue-500',
    userCount: 1256,
  },
  {
    id: 'counselor',
    name: '辅导员',
    description: '辅导员用户，可查寝、查看管辖学生信息、处理违规等',
    level: 2,
    color: 'bg-green-500',
    userCount: 48,
  },
  {
    id: 'dorm_admin',
    name: '宿管',
    description: '宿舍管理员，可管理宿舍分配、处理报修、管理账单等',
    level: 3,
    color: 'bg-amber-500',
    userCount: 24,
  },
  {
    id: 'admin',
    name: '管理员',
    description: '系统管理员，拥有所有功能的访问权限',
    level: 4,
    color: 'bg-red-500',
    userCount: 5,
  },
];

const permissionCategories = [
  { id: 'dormitory', name: '宿舍管理' },
  { id: 'repair', name: '报修管理' },
  { id: 'inspection', name: '查寝管理' },
  { id: 'utility', name: '水电管理' },
  { id: 'checkout', name: '退宿管理' },
  { id: 'report', name: '报表统计' },
  { id: 'system', name: '系统设置' },
];

const initialPermissions: Permission[] = [
  { id: 'dorm_view', name: '查看宿舍信息', description: '查看宿舍和床位信息', category: 'dormitory', roles: ['student', 'counselor', 'dorm_admin', 'admin'] },
  { id: 'dorm_allocate', name: '分配宿舍', description: '为学生分配宿舍床位', category: 'dormitory', roles: ['counselor', 'dorm_admin', 'admin'] },
  { id: 'dorm_adjust', name: '调整宿舍', description: '调整学生宿舍分配', category: 'dormitory', roles: ['counselor', 'dorm_admin', 'admin'] },
  { id: 'dorm_manage', name: '管理宿舍', description: '增删改宿舍信息', category: 'dormitory', roles: ['dorm_admin', 'admin'] },
  { id: 'repair_submit', name: '提交报修', description: '提交维修申请', category: 'repair', roles: ['student', 'counselor', 'dorm_admin', 'admin'] },
  { id: 'repair_my', name: '查看我的报修', description: '查看自己提交的报修单', category: 'repair', roles: ['student', 'counselor', 'dorm_admin', 'admin'] },
  { id: 'repair_all', name: '查看所有报修', description: '查看所有报修单', category: 'repair', roles: ['dorm_admin', 'admin'] },
  { id: 'repair_assign', name: '分配报修', description: '为报修单分配维修人员', category: 'repair', roles: ['dorm_admin', 'admin'] },
  { id: 'inspection_create', name: '创建查寝任务', description: '创建夜间查寝任务', category: 'inspection', roles: ['counselor', 'admin'] },
  { id: 'inspection_view', name: '查看查寝记录', description: '查看查寝记录和结果', category: 'inspection', roles: ['counselor', 'dorm_admin', 'admin'] },
  { id: 'violation_manage', name: '管理违规记录', description: '录入和处理学生违规', category: 'inspection', roles: ['counselor', 'dorm_admin', 'admin'] },
  { id: 'bills_view', name: '查看账单', description: '查看水电账单', category: 'utility', roles: ['student', 'counselor', 'dorm_admin', 'admin'] },
  { id: 'bills_pay', name: '缴纳账单', description: '在线缴纳水电费用', category: 'utility', roles: ['student', 'counselor', 'dorm_admin', 'admin'] },
  { id: 'bills_generate', name: '生成账单', description: '批量生成月度账单', category: 'utility', roles: ['dorm_admin', 'admin'] },
  { id: 'bills_manage', name: '管理账单', description: '修改和管理账单信息', category: 'utility', roles: ['dorm_admin', 'admin'] },
  { id: 'checkout_apply', name: '申请退宿', description: '提交退宿申请', category: 'checkout', roles: ['student', 'counselor', 'dorm_admin', 'admin'] },
  { id: 'checkout_approve', name: '审批退宿', description: '审批和查验退宿申请', category: 'checkout', roles: ['dorm_admin', 'admin'] },
  { id: 'checkout_settle', name: '费用结算', description: '办理退宿费用结算', category: 'checkout', roles: ['dorm_admin', 'admin'] },
  { id: 'report_occupancy', name: '入住率报表', description: '查看宿舍入住率统计', category: 'report', roles: ['dorm_admin', 'admin'] },
  { id: 'report_repair', name: '报修统计报表', description: '查看报修统计分析', category: 'report', roles: ['dorm_admin', 'admin'] },
  { id: 'report_finance', name: '财务报表', description: '查看财务收支报表', category: 'report', roles: ['admin'] },
  { id: 'system_users', name: '用户管理', description: '管理系统用户', category: 'system', roles: ['admin'] },
  { id: 'system_roles', name: '角色权限', description: '管理角色和权限配置', category: 'system', roles: ['admin'] },
  { id: 'system_settings', name: '系统设置', description: '配置系统参数', category: 'system', roles: ['admin'] },
];

export default function PermissionsPage() {
  const { currentUser, hasPermission } = useAuthStore();
  const [permissions, setPermissions] = useState<Permission[]>(initialPermissions);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('dormitory');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleForm, setRoleForm] = useState({ name: '', description: '', level: 1 });

  const [allocationRules, setAllocationRules] = useState({
    personalityWeight: 30,
    sleepScheduleWeight: 25,
    majorWeight: 25,
    gradeWeight: 20,
    sameFloorPreference: true,
    maxRoommates: 4,
    allowCrossGender: false,
  });

  const [rewardSettings, setRewardSettings] = useState({
    repairBonus: 50,
    inspectionBonus: 30,
    violationDeduction: 100,
    onTimePaymentBonus: 10,
    referralBonus: 100,
    maxMonthlyBonus: 500,
    pointsToCashRate: 0.1,
  });

  const togglePermission = (permissionId: string, role: RoleType) => {
    setPermissions((perms) =>
      perms.map((p) => {
        if (p.id === permissionId) {
          const hasRole = p.roles.includes(role);
          return {
            ...p,
            roles: hasRole ? p.roles.filter((r) => r !== role) : [...p.roles, role],
          };
        }
        return p;
      })
    );
  };

  const handleSaveRole = () => {
    setShowRoleModal(false);
    setEditingRole(null);
    setRoleForm({ name: '', description: '', level: 1 });
  };

  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    setRoleForm({
      name: role.name,
      description: role.description,
      level: role.level,
    });
    setShowRoleModal(true);
  };

  const groupedPermissions = permissionCategories.map((cat) => ({
    ...cat,
    permissions: permissions.filter((p) => p.category === cat.id),
  }));

  if (!hasPermission('admin')) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Shield className="mx-auto h-16 w-16 text-gray-300" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
            无访问权限
          </h2>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            您没有权限访问此页面，请联系管理员
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">权限管理</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            管理系统角色、权限配置和分配规则
          </p>
        </div>
      </div>

      <Card>
        <Card.Header>
          <Card.Title className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary-500" />
            角色管理
          </Card.Title>
          <button
            onClick={() => {
              setEditingRole(null);
              setRoleForm({ name: '', description: '', level: 1 });
              setShowRoleModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
          >
            <Plus className="h-4 w-4" />
            新增角色
          </button>
        </Card.Header>
        <Card.Content>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {roles.map((role) => (
              <div
                key={role.id}
                className="rounded-xl border border-gray-200 bg-white p-5 transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn('h-10 w-10 rounded-full', role.color)} />
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {role.name}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        等级 {role.level} · {role.userCount} 人
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEditRole(role)}
                      className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    {role.id !== 'admin' && (
                      <button className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  {role.description}
                </p>
              </div>
            ))}
          </div>
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary-500" />
            权限矩阵
          </Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    权限
                  </th>
                  {roles.map((role) => (
                    <th
                      key={role.id}
                      className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
                    >
                      {role.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {groupedPermissions.map((category) => (
                  <>
                    <tr
                      key={category.id}
                      className="cursor-pointer bg-gray-50 dark:bg-gray-700/50"
                      onClick={() =>
                        setExpandedCategory(
                          expandedCategory === category.id ? null : category.id
                        )
                      }
                    >
                      <td className="px-4 py-3" colSpan={roles.length + 1}>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-gray-900 dark:text-gray-100">
                            {category.name}
                          </span>
                          {expandedCategory === category.id ? (
                            <ChevronUp className="h-4 w-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-gray-400" />
                          )}
                        </div>
                      </td>
                    </tr>
                    {expandedCategory === category.id &&
                      category.permissions.map((perm) => (
                        <tr
                          key={perm.id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-700/30"
                        >
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-gray-100">
                                {perm.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {perm.description}
                              </p>
                            </div>
                          </td>
                          {roles.map((role) => (
                            <td key={role.id} className="px-4 py-3 text-center">
                              <button
                                onClick={() => togglePermission(perm.id, role.id as RoleType)}
                                className={cn(
                                  'inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors',
                                  perm.roles.includes(role.id as RoleType)
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-200 text-gray-400 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600'
                                )}
                              >
                                {perm.roles.includes(role.id as RoleType) ? (
                                  <Check className="h-4 w-4" />
                                ) : (
                                  <X className="h-4 w-4" />
                                )}
                              </button>
                            </td>
                          ))}
                        </tr>
                      ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title className="flex items-center gap-2">
            <Gauge className="h-5 w-5 text-primary-500" />
            分配规则参数
          </Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-6">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    性格匹配权重
                  </label>
                  <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                    {allocationRules.personalityWeight}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={allocationRules.personalityWeight}
                  onChange={(e) =>
                    setAllocationRules({
                      ...allocationRules,
                      personalityWeight: Number(e.target.value),
                    })
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-primary-500 dark:bg-gray-700"
                />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    作息匹配权重
                  </label>
                  <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                    {allocationRules.sleepScheduleWeight}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={allocationRules.sleepScheduleWeight}
                  onChange={(e) =>
                    setAllocationRules({
                      ...allocationRules,
                      sleepScheduleWeight: Number(e.target.value),
                    })
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-primary-500 dark:bg-gray-700"
                />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    专业匹配权重
                  </label>
                  <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                    {allocationRules.majorWeight}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={allocationRules.majorWeight}
                  onChange={(e) =>
                    setAllocationRules({
                      ...allocationRules,
                      majorWeight: Number(e.target.value),
                    })
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-primary-500 dark:bg-gray-700"
                />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    年级匹配权重
                  </label>
                  <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                    {allocationRules.gradeWeight}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={allocationRules.gradeWeight}
                  onChange={(e) =>
                    setAllocationRules({
                      ...allocationRules,
                      gradeWeight: Number(e.target.value),
                    })
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-primary-500 dark:bg-gray-700"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  每间寝室最大人数
                </label>
                <select
                  value={allocationRules.maxRoommates}
                  onChange={(e) =>
                    setAllocationRules({
                      ...allocationRules,
                      maxRoommates: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  <option value={2}>2人</option>
                  <option value={4}>4人</option>
                  <option value={6}>6人</option>
                  <option value={8}>8人</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="flex items-center justify-between rounded-xl border border-gray-200 p-4 cursor-pointer hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      同楼层优先
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      分配时优先考虑同楼层的寝室
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAllocationRules({
                        ...allocationRules,
                        sameFloorPreference: !allocationRules.sameFloorPreference,
                      })
                    }
                    className={cn(
                      'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
                      allocationRules.sameFloorPreference
                        ? 'bg-primary-500'
                        : 'bg-gray-200 dark:bg-gray-700'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                        allocationRules.sameFloorPreference
                          ? 'translate-x-5'
                          : 'translate-x-0'
                      )}
                    />
                  </button>
                </label>

                <label className="flex items-center justify-between rounded-xl border border-gray-200 p-4 cursor-pointer hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      允许跨性别分配
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      是否允许不同性别的学生分配到同一楼层
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAllocationRules({
                        ...allocationRules,
                        allowCrossGender: !allocationRules.allowCrossGender,
                      })
                    }
                    className={cn(
                      'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
                      allocationRules.allowCrossGender
                        ? 'bg-primary-500'
                        : 'bg-gray-200 dark:bg-gray-700'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                        allocationRules.allowCrossGender
                          ? 'translate-x-5'
                          : 'translate-x-0'
                      )}
                    />
                  </button>
                </label>
              </div>

              <button className="w-full rounded-xl bg-primary-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600">
                保存分配规则
              </button>
            </div>
          </div>
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary-500" />
            奖励机制设置
          </Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                id: 'repairBonus',
                name: '报修奖励积分',
                description: '学生提交报修单可获得的积分',
                value: rewardSettings.repairBonus,
                unit: '积分',
                icon: Settings,
              },
              {
                id: 'inspectionBonus',
                name: '查寝奖励积分',
                description: '辅导员完成查寝任务可获得的积分',
                value: rewardSettings.inspectionBonus,
                unit: '积分',
                icon: Check,
              },
              {
                id: 'violationDeduction',
                name: '违规扣分',
                description: '学生违纪扣除的积分',
                value: rewardSettings.violationDeduction,
                unit: '积分',
                icon: X,
              },
              {
                id: 'onTimePaymentBonus',
                name: '按时缴费奖励',
                description: '按时缴纳水电费可获得的积分',
                value: rewardSettings.onTimePaymentBonus,
                unit: '积分',
                icon: CheckCircle,
              },
              {
                id: 'referralBonus',
                name: '推荐奖励',
                description: '推荐新用户入住可获得的积分',
                value: rewardSettings.referralBonus,
                unit: '积分',
                icon: Users,
              },
              {
                id: 'maxMonthlyBonus',
                name: '月度最高奖励',
                description: '每月可获得的最高积分上限',
                value: rewardSettings.maxMonthlyBonus,
                unit: '积分',
                icon: Star,
              },
            ].map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-900/20">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100">
                      {item.name}
                    </h4>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {item.description}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <input
                        type="number"
                        value={
                          rewardSettings[
                            item.id as keyof typeof rewardSettings
                          ] as number
                        }
                        onChange={(e) =>
                          setRewardSettings({
                            ...rewardSettings,
                            [item.id]: Number(e.target.value),
                          })
                        }
                        className="w-24 rounded-lg border border-gray-200 px-3 py-1 text-sm dark:border-gray-700 dark:bg-gray-700 dark:text-gray-200"
                      />
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {item.unit}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-700/50">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100">
                  积分兑换比例
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  积分兑换现金的比例（1积分 = ?元）
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                  1
                </span>
                <span className="text-gray-400">=</span>
                <input
                  type="number"
                  step="0.01"
                  value={rewardSettings.pointsToCashRate}
                  onChange={(e) =>
                    setRewardSettings({
                      ...rewardSettings,
                      pointsToCashRate: Number(e.target.value),
                    })
                  }
                  className="w-24 rounded-lg border border-gray-200 px-3 py-2 text-center text-lg font-bold text-primary-600 dark:border-gray-700 dark:bg-gray-800 dark:text-primary-400"
                />
                <span className="text-gray-500 dark:text-gray-400">元</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600">
              <Save className="h-4 w-4" />
              保存奖励设置
            </button>
          </div>
        </Card.Content>
      </Card>

      <Modal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        title={editingRole ? '编辑角色' : '新增角色'}
        size="md"
        footer={
          <>
            <button
              onClick={() => setShowRoleModal(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              取消
            </button>
            <button
              onClick={handleSaveRole}
              className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              保存
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              角色名称
            </label>
            <input
              type="text"
              value={roleForm.name}
              onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
              placeholder="请输入角色名称"
              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              角色描述
            </label>
            <textarea
              rows={3}
              value={roleForm.description}
              onChange={(e) =>
                setRoleForm({ ...roleForm, description: e.target.value })
              }
              placeholder="请输入角色描述"
              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              权限等级
            </label>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setRoleForm({ ...roleForm, level })}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full font-semibold transition-colors',
                    roleForm.level === level
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
