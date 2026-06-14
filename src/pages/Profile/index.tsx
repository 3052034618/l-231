import { useState } from 'react';
import {
  User,
  Building,
  Calendar,
  BookOpen,
  Phone,
  Mail,
  Key,
  AlertTriangle,
  Check,
  Edit3,
  Save,
  X,
  Home,
  Bed,
  Users,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Card from '@/components/ui/Card';
import DataTable from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import { useAuthStore } from '@/store/useAuthStore';
import { useDataStore } from '@/store/useDataStore';
import type { Violation } from '@/types';

const roleNames: Record<string, string> = {
  student: '学生',
  counselor: '辅导员',
  dorm_admin: '宿管',
  admin: '管理员',
};

export default function ProfilePage() {
  const { currentUser } = useAuthStore();
  const { inspections, updateDormitory, dormitories } = useDataStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: currentUser?.name || '',
    phone: '13800138001',
    email: `${currentUser?.studentId || 'user'}@school.edu.cn`,
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const myViolations: Violation[] = inspections.flatMap((i) =>
    i.violations.filter((v) => v.studentId === currentUser?.studentId)
  );

  const myDormitory = dormitories.find((d) =>
    d.beds.some((b) => b.studentId === currentUser?.studentId)
  );

  const myBed = myDormitory?.beds.find(
    (b) => b.studentId === currentUser?.studentId
  );

  const handleSaveProfile = () => {
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditData({
      name: currentUser?.name || '',
      phone: '13800138001',
      email: `${currentUser?.studentId || 'user'}@school.edu.cn`,
    });
    setIsEditing(false);
  };

  const handleChangePassword = () => {
    setPasswordError('');

    if (passwordForm.oldPassword !== '123456') {
      setPasswordError('原密码不正确');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('新密码长度不能少于6位');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('两次输入的新密码不一致');
      return;
    }

    setShowPasswordModal(false);
    setPasswordForm({
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  const violationColumns = [
    {
      key: 'type',
      title: '违规类型',
      sortable: true,
    },
    {
      key: 'points',
      title: '扣分',
      sortable: true,
      align: 'center' as const,
      render: (v: number) => (
        <span className="font-semibold text-red-500">-{v}分</span>
      ),
    },
    {
      key: 'remark',
      title: '备注',
      sortable: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">个人中心</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          查看和管理您的个人信息
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <Card.Content className="text-center">
            <div className="relative inline-block">
              <img
                src={currentUser?.avatar}
                alt={currentUser?.name}
                className="mx-auto h-24 w-24 rounded-full border-4 border-white shadow-lg dark:border-gray-700"
              />
              <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-white shadow">
                <Edit3 className="h-4 w-4" />
              </div>
            </div>
            <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-100">
              {currentUser?.name}
            </h2>
            <StatusBadge
              status="info"
              text={roleNames[currentUser?.role || 'student']}
              className="mt-2"
            />
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {currentUser?.studentId ? `学号：${currentUser.studentId}` : ''}
            </p>

            <div className="mt-6 space-y-3 text-left">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gray-400" />
                {isEditing ? (
                  <input
                    type="tel"
                    value={editData.phone}
                    onChange={(e) =>
                      setEditData({ ...editData, phone: e.target.value })
                    }
                    className="flex-1 rounded-lg border border-gray-200 px-3 py-1 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                  />
                ) : (
                  <span className="text-gray-700 dark:text-gray-300">{editData.phone}</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gray-400" />
                {isEditing ? (
                  <input
                    type="email"
                    value={editData.email}
                    onChange={(e) =>
                      setEditData({ ...editData, email: e.target.value })
                    }
                    className="flex-1 rounded-lg border border-gray-200 px-3 py-1 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                  />
                ) : (
                  <span className="text-gray-700 dark:text-gray-300">{editData.email}</span>
                )}
              </div>
              {currentUser?.department && (
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {currentUser.department}
                  </span>
                </div>
              )}
              {currentUser?.grade && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">
                    {currentUser.grade}级
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 flex gap-3">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  <Edit3 className="h-4 w-4" />
                  编辑资料
                </button>
              ) : (
                <>
                  <button
                    onClick={handleCancelEdit}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <X className="h-4 w-4" />
                    取消
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600"
                  >
                    <Save className="h-4 w-4" />
                    保存
                  </button>
                </>
              )}
            </div>

            <button
              onClick={() => setShowPasswordModal(true)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Key className="h-4 w-4" />
              修改密码
            </button>
          </Card.Content>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <Home className="h-5 w-5 text-primary-500" />
                入住信息
              </Card.Title>
            </Card.Header>
            <Card.Content>
              {myDormitory && myBed ? (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-900/20">
                        <Building className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">楼栋</p>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {myDormitory.buildingName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-500 dark:bg-blue-900/20">
                        <Bed className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">寝室床位</p>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {myDormitory.roomNumber}室 {myBed.bedNumber}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-500 dark:bg-green-900/20">
                        <Users className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">当前入住</p>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {myDormitory.occupiedBeds}/{myDormitory.bedCount}人
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-900/20">
                        <Calendar className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">入住日期</p>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {myBed.checkInDate
                            ? new Date(myBed.checkInDate).toLocaleDateString('zh-CN')
                            : '未登记'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500 dark:text-gray-400">
                  <Building className="mx-auto h-12 w-12 text-gray-300" />
                  <p className="mt-4">暂无入住信息</p>
                </div>
              )}
            </Card.Content>
          </Card>

          {currentUser?.role === 'student' && (
            <Card>
              <Card.Header>
                <Card.Title className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  违规记录
                </Card.Title>
                <span className="text-sm text-gray-500">共 {myViolations.length} 条记录</span>
              </Card.Header>
              <Card.Content>
                {myViolations.length > 0 ? (
                  <>
                    <div className="mb-4 flex items-center gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-900/20">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                        <span className="text-2xl font-bold">
                          {myViolations.reduce((sum, v) => sum + v.points, 0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-amber-700 dark:text-amber-400">
                          累计扣分
                        </p>
                        <p className="text-sm text-amber-600 dark:text-amber-300">
                          请遵守宿舍管理规定，扣分超过10分将影响评优资格
                        </p>
                      </div>
                    </div>
                    <DataTable
                      columns={violationColumns}
                      data={myViolations}
                      pagination
                      pageSize={5}
                    />
                  </>
                ) : (
                  <div className="py-12 text-center">
                    <Check className="mx-auto h-12 w-12 text-green-500" />
                    <p className="mt-4 font-medium text-gray-900 dark:text-gray-100">
                      暂无违规记录
                    </p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      继续保持良好的宿舍行为
                    </p>
                  </div>
                )}
              </Card.Content>
            </Card>
          )}
        </div>
      </div>

      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        style={{ display: showPasswordModal ? 'flex' : 'none' }}
        onClick={() => setShowPasswordModal(false)}
      >
        <div
          className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              修改密码
            </h2>
            <button
              onClick={() => setShowPasswordModal(false)}
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4 p-5">
            {passwordError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
                <AlertTriangle className="h-4 w-4" />
                {passwordError}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                原密码
              </label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type={showOldPassword ? 'text' : 'password'}
                  value={passwordForm.oldPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, oldPassword: e.target.value })
                  }
                  placeholder="请输入原密码"
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showOldPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                新密码
              </label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="请输入新密码（至少6位）"
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                确认新密码
              </label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  placeholder="请再次输入新密码"
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gray-200 p-5 dark:border-gray-700">
            <button
              onClick={() => setShowPasswordModal(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              取消
            </button>
            <button
              onClick={handleChangePassword}
              className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              确认修改
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
