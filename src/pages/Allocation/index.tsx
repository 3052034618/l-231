import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import { useDataStore } from '@/store/useDataStore';
import { useAuthStore } from '@/store/useAuthStore';
import type { StudentPreference, AllocationResult, MatchedRoommate } from '@/types';
import { cn } from '@/lib/utils';
import {
  User,
  Building2,
  Clock,
  Cigarette,
  BookOpen,
  Moon,
  Sun,
  Zap,
  Check,
  X,
  Sparkles,
  Loader2,
  Home,
  MapPin,
  AlertTriangle,
  Heart,
  ArrowRight,
} from 'lucide-react';

const personalityOptions = [
  { value: '开朗', label: '开朗', icon: Zap, color: 'text-yellow-500' },
  { value: '安静', label: '安静', icon: Moon, color: 'text-blue-500' },
  { value: '爱学习', label: '爱学习', icon: BookOpen, color: 'text-green-500' },
  { value: '喜欢运动', label: '喜欢运动', icon: Heart, color: 'text-red-500' },
  { value: '文艺', label: '文艺', icon: Sparkles, color: 'text-purple-500' },
  { value: '社交达人', label: '社交达人', icon: User, color: 'text-orange-500' },
];

const sleepScheduleOptions = [
  { value: '早睡早起', label: '早睡早起', description: '22:00-06:00', icon: Sun },
  { value: '晚睡晚起', label: '晚睡晚起', description: '24:00-10:00', icon: Moon },
  { value: '规律作息', label: '规律作息', description: '23:00-07:00', icon: Clock },
  { value: '熬夜党', label: '熬夜党', description: '凌晨1点后入睡', icon: Zap },
];

const studyHabitOptions = [
  { value: '图书馆学习', label: '图书馆学习', icon: BookOpen },
  { value: '宿舍学习', label: '宿舍学习', icon: Home },
  { value: '熬夜学习', label: '熬夜学习', icon: Moon },
];

interface FormErrors {
  personality?: string;
  sleepSchedule?: string;
  major?: string;
  grade?: string;
  studyHabit?: string;
}

export default function Allocation() {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const {
    addStudentPreference,
    createAllocation,
    confirmAllocation,
    expireAllocation,
    cancelAllocation,
    allocationResults,
    getStudentPreference,
  } = useDataStore();

  const studentId = currentUser?.studentId || currentUser?.id || '';
  const studentName = currentUser?.name || '';

  const existingPref = useMemo(() => {
    return studentId ? getStudentPreference(studentId) : undefined;
  }, [studentId, getStudentPreference]);

  const [personality, setPersonality] = useState<string[]>(existingPref?.personality || []);
  const [sleepSchedule, setSleepSchedule] = useState(existingPref?.sleepSchedule || '');
  const [major, setMajor] = useState(existingPref?.major || currentUser?.department || '');
  const [grade, setGrade] = useState(existingPref?.grade || currentUser?.grade || '');
  const [smoke, setSmoke] = useState(existingPref?.smoke || false);
  const [studyHabit, setStudyHabit] = useState(existingPref?.studyHabit || '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isMatching, setIsMatching] = useState(false);
  const [allocationResult, setAllocationResult] = useState<AllocationResult | null>(null);
  const [countdown, setCountdown] = useState<number>(0);
  const [matchError, setMatchError] = useState<string | null>(null);
  const hasExpiredRef = useRef(false);

  const latestAllocation = useMemo(() => {
    return allocationResults
      .filter((a) => a.studentId === studentId)
      .sort(
        (a, b) =>
          new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
      )[0];
  }, [allocationResults, studentId]);

  useEffect(() => {
    if (latestAllocation) {
      setAllocationResult(latestAllocation);
      if (latestAllocation.status === 'pending') {
        hasExpiredRef.current = false;
        const expireTime = new Date(latestAllocation.expireTime).getTime();
        const now = Date.now();
        const remaining = Math.max(0, Math.floor((expireTime - now) / 1000));
        setCountdown(remaining);
      } else {
        setCountdown(0);
      }
    }
  }, [latestAllocation]);

  useEffect(() => {
    if (!allocationResult || allocationResult.status !== 'pending') return;

    const updateCountdown = () => {
      const expireTime = new Date(allocationResult.expireTime).getTime();
      const now = Date.now();
      const remaining = Math.max(0, Math.floor((expireTime - now) / 1000));
      setCountdown(remaining);

      if (remaining <= 0 && !hasExpiredRef.current) {
        hasExpiredRef.current = true;
        const current = useDataStore.getState().allocationResults.find(
          (a) => a.id === allocationResult.id
        );
        if (current && current.status === 'pending') {
          expireAllocation(allocationResult.id);
        }
        setAllocationResult((prev) =>
          prev ? { ...prev, status: 'expired' } : null
        );
      }
    };

    updateCountdown();

    if (countdown > 0 || (allocationResult.status === 'pending' && countdown === 0)) {
      const timer = setInterval(updateCountdown, 1000);
      return () => clearInterval(timer);
    }
  }, [allocationResult, expireAllocation, countdown]);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (personality.length === 0) {
      newErrors.personality = '请至少选择一个性格标签';
    }
    if (!sleepSchedule) {
      newErrors.sleepSchedule = '请选择作息习惯';
    }
    if (!major.trim()) {
      newErrors.major = '请输入专业';
    }
    if (!grade.trim()) {
      newErrors.grade = '请输入年级';
    }
    if (!studyHabit) {
      newErrors.studyHabit = '请选择学习习惯';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleMatch = async () => {
    if (!validateForm()) return;
    if (!studentId || !studentName) {
      console.error('用户信息缺失');
      return;
    }

    const preference: StudentPreference = {
      studentId,
      personality,
      sleepSchedule,
      major,
      grade,
      smoke,
      studyHabit,
    };

    addStudentPreference(preference);

    setIsMatching(true);
    setMatchError(null);
    hasExpiredRef.current = false;

    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      const result = createAllocation(studentId, studentName, preference);
      setAllocationResult(result);
      const expireTime = new Date(result.expireTime).getTime();
      const now = Date.now();
      setCountdown(Math.max(0, Math.floor((expireTime - now) / 1000)));
    } catch (error) {
      const msg = error instanceof Error ? error.message : '匹配失败，请稍后再试';
      setMatchError(msg);
    } finally {
      setIsMatching(false);
    }
  };

  const handleConfirm = () => {
    if (!allocationResult) return;
    confirmAllocation(allocationResult.id);
    setAllocationResult((prev) =>
      prev ? { ...prev, status: 'confirmed' as const } : null
    );
    setTimeout(() => {
      navigate('/checkin');
    }, 800);
  };

  const handleCancel = () => {
    if (!allocationResult) return;
    cancelAllocation(allocationResult.id);
    setAllocationResult((prev) =>
      prev ? { ...prev, status: 'cancelled' as const } : null
    );
  };

  const handleReset = () => {
    setAllocationResult(null);
    setCountdown(0);
    hasExpiredRef.current = false;
  };

  const togglePersonality = (value: string) => {
    setPersonality((prev) =>
      prev.includes(value)
        ? prev.filter((p) => p !== value)
        : [...prev, value]
    );
    if (errors.personality) {
      setErrors((prev) => ({ ...prev, personality: undefined }));
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 80) return 'text-blue-500';
    if (score >= 70) return 'text-yellow-500';
    return 'text-orange-500';
  };

  const getMatchScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 80) return 'bg-blue-500';
    if (score >= 70) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  const canRematch =
    !allocationResult ||
    allocationResult.status === 'expired' ||
    allocationResult.status === 'cancelled' ||
    allocationResult.status === 'confirmed';

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          智能宿舍分配
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          填写您的生活偏好，我们将为您智能匹配最合适的室友和房间
        </p>
      </div>

      {matchError && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-900/50 dark:bg-orange-900/20">
          <AlertTriangle className="h-6 w-6 text-orange-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-orange-700 dark:text-orange-400">暂无可用床位</p>
            <p className="text-sm text-orange-600 dark:text-orange-300">
              {matchError}。您可以稍后再来尝试，或联系宿管中心咨询。
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="h-fit">
          <Card.Header>
            <Card.Title className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary-500" />
              学生偏好设置
            </Card.Title>
          </Card.Header>
          <Card.Content className="space-y-6">
            <div className="flex items-center gap-3 rounded-xl bg-primary-50 p-3 dark:bg-primary-900/20">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-gray-800">
                <User className="h-5 w-5 text-primary-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {studentName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  学号：{studentId}
                </p>
              </div>
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                性格标签 <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {personalityOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = personality.includes(option.value);
                  return (
                    <button
                      key={option.value}
                      onClick={() => togglePersonality(option.value)}
                      disabled={!canRematch || allocationResult?.status === 'pending'}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all',
                        isSelected
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
                        (!canRematch || allocationResult?.status === 'pending') &&
                          'cursor-not-allowed opacity-60'
                      )}
                    >
                      <Icon className={cn('h-6 w-6', option.color)} />
                      <span
                        className={cn(
                          'text-sm font-medium',
                          isSelected
                            ? 'text-primary-700 dark:text-primary-400'
                            : 'text-gray-700 dark:text-gray-300'
                        )}
                      >
                        {option.label}
                      </span>
                      {isSelected && (
                        <Check className="h-4 w-4 text-primary-500" />
                      )}
                    </button>
                  );
                })}
              </div>
              {errors.personality && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.personality}
                </p>
              )}
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                作息习惯 <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {sleepScheduleOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = sleepSchedule === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSleepSchedule(option.value);
                        if (errors.sleepSchedule) {
                          setErrors((prev) => ({
                            ...prev,
                            sleepSchedule: undefined,
                          }));
                        }
                      }}
                      disabled={!canRematch || allocationResult?.status === 'pending'}
                      className={cn(
                        'flex items-start gap-3 rounded-xl border-2 p-3 text-left transition-all',
                        isSelected
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
                        (!canRematch || allocationResult?.status === 'pending') &&
                          'cursor-not-allowed opacity-60'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-5 w-5 shrink-0',
                          isSelected
                            ? 'text-primary-500'
                            : 'text-gray-400 dark:text-gray-500'
                        )}
                      />
                      <div>
                        <p
                          className={cn(
                            'text-sm font-medium',
                            isSelected
                              ? 'text-primary-700 dark:text-primary-400'
                              : 'text-gray-700 dark:text-gray-300'
                          )}
                        >
                          {option.label}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {option.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              {errors.sleepSchedule && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.sleepSchedule}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  专业 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={major}
                  onChange={(e) => {
                    setMajor(e.target.value);
                    if (errors.major) {
                      setErrors((prev) => ({ ...prev, major: undefined }));
                    }
                  }}
                  placeholder="请输入专业"
                  disabled={!canRematch || allocationResult?.status === 'pending'}
                  className={cn(
                    'w-full rounded-xl border-2 px-4 py-2.5 text-sm outline-none transition-all',
                    errors.major
                      ? 'border-red-300 focus:border-red-500 dark:border-red-700'
                      : 'border-gray-200 focus:border-primary-500 dark:border-gray-700',
                    (!canRematch || allocationResult?.status === 'pending') &&
                      'cursor-not-allowed bg-gray-50 dark:bg-gray-800'
                  )}
                />
                {errors.major && (
                  <p className="mt-1 text-sm text-red-500">{errors.major}</p>
                )}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  年级 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => {
                    setGrade(e.target.value);
                    if (errors.grade) {
                      setErrors((prev) => ({ ...prev, grade: undefined }));
                    }
                  }}
                  placeholder="如：2024级"
                  disabled={!canRematch || allocationResult?.status === 'pending'}
                  className={cn(
                    'w-full rounded-xl border-2 px-4 py-2.5 text-sm outline-none transition-all',
                    errors.grade
                      ? 'border-red-300 focus:border-red-500 dark:border-red-700'
                      : 'border-gray-200 focus:border-primary-500 dark:border-gray-700',
                    (!canRematch || allocationResult?.status === 'pending') &&
                      'cursor-not-allowed bg-gray-50 dark:bg-gray-800'
                  )}
                />
                {errors.grade && (
                  <p className="mt-1 text-sm text-red-500">{errors.grade}</p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                是否吸烟
              </label>
              <div className="flex items-center gap-4">
                <label
                  className={cn(
                    'flex cursor-pointer items-center gap-2',
                    (!canRematch || allocationResult?.status === 'pending') &&
                      'cursor-not-allowed opacity-60'
                  )}
                >
                  <input
                    type="radio"
                    checked={smoke === true}
                    onChange={() => setSmoke(true)}
                    disabled={!canRematch || allocationResult?.status === 'pending'}
                    className="h-4 w-4 accent-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    是
                  </span>
                </label>
                <label
                  className={cn(
                    'flex cursor-pointer items-center gap-2',
                    (!canRematch || allocationResult?.status === 'pending') &&
                      'cursor-not-allowed opacity-60'
                  )}
                >
                  <input
                    type="radio"
                    checked={smoke === false}
                    onChange={() => setSmoke(false)}
                    disabled={!canRematch || allocationResult?.status === 'pending'}
                    className="h-4 w-4 accent-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    否
                  </span>
                </label>
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 dark:bg-amber-900/20">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  为了您和他人的健康，宿舍区内禁止吸烟。选择"是"可能会影响您的匹配结果。
                </p>
              </div>
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                学习习惯 <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-3">
                {studyHabitOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = studyHabit === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => {
                        setStudyHabit(option.value);
                        if (errors.studyHabit) {
                          setErrors((prev) => ({
                            ...prev,
                            studyHabit: undefined,
                          }));
                        }
                      }}
                      disabled={!canRematch || allocationResult?.status === 'pending'}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-all',
                        isSelected
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
                        (!canRematch || allocationResult?.status === 'pending') &&
                          'cursor-not-allowed opacity-60'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-6 w-6',
                          isSelected
                            ? 'text-primary-500'
                            : 'text-gray-400 dark:text-gray-500'
                        )}
                      />
                      <span
                        className={cn(
                          'text-sm font-medium',
                          isSelected
                            ? 'text-primary-700 dark:text-primary-400'
                            : 'text-gray-700 dark:text-gray-300'
                        )}
                      >
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.studyHabit && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.studyHabit}
                </p>
              )}
            </div>

            {!allocationResult && (
              <button
                onClick={handleMatch}
                disabled={isMatching}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-3 font-medium text-white shadow-lg shadow-primary-500/30 transition-all hover:from-primary-600 hover:to-primary-700 hover:shadow-xl hover:shadow-primary-500/40 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isMatching ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    智能匹配中...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    开始智能匹配
                  </>
                )}
              </button>
            )}
          </Card.Content>
        </Card>

        <Card className="h-fit">
          <Card.Header>
            <Card.Title className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary-500" />
              智能匹配结果
            </Card.Title>
          </Card.Header>
          <Card.Content>
            {isMatching && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                  <div className="absolute inset-0 animate-ping rounded-full bg-primary-500/20" />
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary-400 to-primary-600">
                    <Sparkles className="h-12 w-12 animate-pulse text-white" />
                  </div>
                </div>
                <p className="mt-6 text-lg font-medium text-gray-900 dark:text-gray-100">
                  正在为您智能匹配...
                </p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  分析您的偏好，寻找最合适的室友和房间
                </p>
                <div className="mt-6 flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-2 w-2 animate-bounce rounded-full bg-primary-500"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {!isMatching && !allocationResult && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                  <Building2 className="h-12 w-12 text-gray-400" />
                </div>
                <p className="mt-6 text-lg font-medium text-gray-900 dark:text-gray-100">
                  等待匹配
                </p>
                <p className="mt-2 max-w-xs text-sm text-gray-500 dark:text-gray-400">
                  请在左侧填写您的生活偏好，然后点击"开始智能匹配"按钮
                </p>
              </div>
            )}

            {!isMatching && allocationResult && (
              <div className="space-y-6">
                {allocationResult.status === 'pending' && countdown > 0 && (
                  <div className="flex items-center justify-between rounded-xl border-2 border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
                    <div className="flex items-center gap-3">
                      <Clock className="h-6 w-6 text-amber-500" />
                      <div>
                        <p className="text-sm font-medium text-amber-800 dark:text-amber-400">
                          请在 {formatCountdown(countdown)} 内确认
                        </p>
                        <p className="text-xs text-amber-600 dark:text-amber-500">
                          超时未确认，床位将自动释放
                        </p>
                      </div>
                    </div>
                    <div className="rounded-lg bg-amber-200 px-3 py-1.5 text-lg font-bold text-amber-800 dark:bg-amber-800 dark:text-amber-200">
                      {formatCountdown(countdown)}
                    </div>
                  </div>
                )}

                {allocationResult.status === 'pending' && countdown <= 0 && (
                  <div className="flex items-center gap-3 rounded-xl border-2 border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
                    <Clock className="h-6 w-6 text-red-500" />
                    <div>
                      <p className="text-sm font-medium text-red-800 dark:text-red-400">
                        倒计时已结束
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-500">
                        床位正在释放中，请点击重新匹配
                      </p>
                    </div>
                  </div>
                )}

                {allocationResult.status === 'confirmed' && (
                  <div className="flex items-center justify-between rounded-xl border-2 border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
                    <div className="flex items-center gap-3">
                      <Check className="h-6 w-6 text-green-500" />
                      <div>
                        <p className="text-sm font-medium text-green-800 dark:text-green-400">
                          已确认入住
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-500">
                          您的床位已锁定，即将跳转到入住登记
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate('/checkin')}
                      className="flex items-center gap-1 rounded-lg bg-green-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-600"
                    >
                      立即前往
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {allocationResult.status === 'expired' && (
                  <div className="flex items-center gap-3 rounded-xl border-2 border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
                    <X className="h-6 w-6 text-red-500" />
                    <div>
                      <p className="text-sm font-medium text-red-800 dark:text-red-400">
                        已超时
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-500">
                        您未在规定时间内确认，床位已自动释放
                      </p>
                    </div>
                  </div>
                )}

                {allocationResult.status === 'cancelled' && (
                  <div className="flex items-center gap-3 rounded-xl border-2 border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
                    <X className="h-6 w-6 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-400">
                        已取消
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-500">
                        您已取消本次分配
                      </p>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    <User className="h-4 w-4 text-primary-500" />
                    匹配室友 ({allocationResult.roommates.length}人)
                  </h3>
                  <div className="space-y-3">
                    {allocationResult.roommates.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center dark:border-gray-600">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          您是该房间第一位入住的同学
                        </p>
                      </div>
                    ) : (
                      allocationResult.roommates.map((roommate: MatchedRoommate) => (
                        <div
                          key={roommate.id}
                          className="flex items-center gap-4 rounded-xl border border-gray-200 p-4 transition-all hover:border-primary-300 hover:shadow-sm dark:border-gray-700 dark:hover:border-primary-700"
                        >
                          <img
                            src={roommate.avatar}
                            alt={roommate.name}
                            className="h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-700"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900 dark:text-gray-100">
                                {roommate.name}
                              </p>
                              <span
                                className={cn(
                                  'rounded-full px-2 py-0.5 text-xs font-semibold text-white',
                                  getMatchScoreBg(roommate.matchScore)
                                )}
                              >
                                {roommate.matchScore}% 匹配
                              </span>
                            </div>
                            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                              {roommate.major} · {roommate.grade}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1">
                              {roommate.personality.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    <Home className="h-4 w-4 text-primary-500" />
                    房间信息
                  </h3>
                  <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                          <Building2 className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            楼栋
                          </p>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            {allocationResult.buildingName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                          <MapPin className="h-5 w-5 text-green-500" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            楼层
                          </p>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            {allocationResult.floor}层
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                          <Home className="h-5 w-5 text-purple-500" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            房间号
                          </p>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            {allocationResult.roomNumber}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
                          <User className="h-5 w-5 text-orange-500" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            床位号
                          </p>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            {allocationResult.bedNumber}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {allocationResult.status === 'pending' && countdown > 0 && (
                  <div className="flex gap-3">
                    <button
                      onClick={handleConfirm}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-6 py-3 font-medium text-white shadow-lg shadow-green-500/30 transition-all hover:from-green-600 hover:to-green-700 hover:shadow-xl hover:shadow-green-500/40"
                    >
                      <Check className="h-5 w-5" />
                      确认入住
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center justify-center gap-2 rounded-xl border-2 border-gray-200 px-6 py-3 font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      <X className="h-5 w-5" />
                      取消
                    </button>
                  </div>
                )}

                {allocationResult.status === 'expired' && (
                  <button
                    onClick={handleReset}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-3 font-medium text-white shadow-lg shadow-primary-500/30 transition-all hover:from-primary-600 hover:to-primary-700 hover:shadow-xl hover:shadow-primary-500/40"
                  >
                    <Sparkles className="h-5 w-5" />
                    重新匹配
                  </button>
                )}

                {allocationResult.status === 'cancelled' && (
                  <button
                    onClick={handleReset}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-3 font-medium text-white shadow-lg shadow-primary-500/30 transition-all hover:from-primary-600 hover:to-primary-700 hover:shadow-xl hover:shadow-primary-500/40"
                  >
                    <Sparkles className="h-5 w-5" />
                    重新匹配
                  </button>
                )}
              </div>
            )}
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
