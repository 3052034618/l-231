import { useState, useEffect, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import QRCodeDisplay from '@/components/ui/QRCodeDisplay';
import StatusBadge from '@/components/ui/StatusBadge';
import { useDataStore } from '@/store/useDataStore';
import type { AllocationResult, CheckinRecord } from '@/types';
import { cn } from '@/lib/utils';
import {
  User,
  Building2,
  Home,
  Calendar,
  Check,
  Clock,
  Key,
  FileText,
  QrCode,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export default function Checkin() {
  const {
    allocationResults,
    checkinRecords,
    createCheckinRecord,
    updateCheckinStep,
    completeCheckin,
    dormitories,
  } = useDataStore();

  const [studentId] = useState('202401001');
  const [studentName] = useState('张明');
  const [checkinRecord, setCheckinRecord] = useState<CheckinRecord | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const confirmedAllocation = useMemo(() => {
    return allocationResults
      .filter((a) => a.studentId === studentId && a.status === 'confirmed')
      .sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())[0];
  }, [allocationResults, studentId]);

  const latestCheckinRecord = useMemo(() => {
    return checkinRecords
      .filter((r) => r.studentId === studentId)
      .sort((a, b) => new Date(b.checkinTime).getTime() - new Date(a.checkinTime).getTime())[0];
  }, [checkinRecords, studentId]);

  useEffect(() => {
    if (latestCheckinRecord) {
      setCheckinRecord(latestCheckinRecord);
    } else if (confirmedAllocation) {
      const record = createCheckinRecord(
        confirmedAllocation,
        '计算机科学与技术',
        '2024级'
      );
      setCheckinRecord(record);
    }
  }, [confirmedAllocation, latestCheckinRecord, createCheckinRecord]);

  const currentStep = useMemo(() => {
    if (!checkinRecord) return 0;
    const completedSteps = checkinRecord.steps.filter((s) => s.completed).length;
    return completedSteps;
  }, [checkinRecord]);

  const handleNextStep = async () => {
    if (!checkinRecord || checkinRecord.status === 'completed') return;

    const nextStepId = currentStep + 1;
    if (nextStepId > 4) return;

    setIsProcessing(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (nextStepId === 4) {
      completeCheckin(checkinRecord.id);
      setCheckinRecord((prev) =>
        prev ? { ...prev, status: 'completed', steps: prev.steps.map((s) => ({ ...s, completed: true })) } : null
      );
    } else {
      updateCheckinStep(checkinRecord.id, nextStepId);
      setCheckinRecord((prev) =>
        prev
          ? {
              ...prev,
              steps: prev.steps.map((s) =>
                s.id <= nextStepId ? { ...s, completed: true } : s
              ),
            }
          : null
      );
    }

    setIsProcessing(false);
  };

  const handleReset = () => {
    if (!confirmedAllocation) return;
    const record = createCheckinRecord(
      confirmedAllocation,
      '计算机科学与技术',
      '2024级'
    );
    setCheckinRecord(record);
  };

  const getStepIcon = (step: { id: number; completed: boolean }) => {
    if (step.completed) {
      return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    }
    if (step.id === currentStep + 1) {
      return <Clock className="h-5 w-5 text-primary-500" />;
    }
    return <div className="h-5 w-5 rounded-full bg-gray-200 dark:bg-gray-700" />;
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'yyyy年MM月dd日 HH:mm', { locale: zhCN });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          入住登记
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          完成入住手续，领取您的宿舍钥匙和门禁权限
        </p>
      </div>

      {!confirmedAllocation && !checkinRecord && (
        <Card>
          <Card.Content className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
              <AlertCircle className="h-12 w-12 text-amber-500" />
            </div>
            <p className="mt-6 text-lg font-medium text-gray-900 dark:text-gray-100">
              暂无分配信息
            </p>
            <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
              您还没有完成宿舍分配，请先前往宿舍分配页面完成智能匹配并确认入住
            </p>
          </Card.Content>
        </Card>
      )}

      {(confirmedAllocation || checkinRecord) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <Card.Header>
                <Card.Title className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary-500" />
                  入住单信息
                </Card.Title>
                {checkinRecord?.status === 'completed' && (
                  <StatusBadge status="success" text="已完成" showIcon />
                )}
                {checkinRecord?.status === 'pending' && (
                  <StatusBadge status="processing" text="进行中" showIcon />
                )}
              </Card.Header>
              <Card.Content className="space-y-6">
                <div className="flex items-center gap-4 rounded-xl bg-gradient-to-r from-primary-50 to-blue-50 p-4 dark:from-primary-900/20 dark:to-blue-900/20">
                  <img
                    src={checkinRecord?.studentAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${studentId}`}
                    alt={studentName}
                    className="h-16 w-16 rounded-full border-4 border-white shadow-md dark:border-gray-700"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                      {studentName}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      学号: {studentId}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-primary-700 shadow-sm dark:bg-gray-800 dark:text-primary-400">
                        {checkinRecord?.major || '计算机科学与技术'}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-400">
                        {checkinRecord?.grade || '2024级'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                      <Building2 className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        楼栋
                      </p>
                      <p className="mt-0.5 font-semibold text-gray-900 dark:text-gray-100">
                        {checkinRecord?.buildingName || confirmedAllocation?.buildingName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                      <Home className="h-5 w-5 text-green-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        房间号
                      </p>
                      <p className="mt-0.5 font-semibold text-gray-900 dark:text-gray-100">
                        {checkinRecord?.roomNumber || confirmedAllocation?.roomNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                      <User className="h-5 w-5 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        床位号
                      </p>
                      <p className="mt-0.5 font-semibold text-gray-900 dark:text-gray-100">
                        {checkinRecord?.bedNumber || confirmedAllocation?.bedNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
                      <Calendar className="h-5 w-5 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        入住时间
                      </p>
                      <p className="mt-0.5 font-semibold text-gray-900 dark:text-gray-100">
                        {checkinRecord ? formatDate(checkinRecord.checkinTime) : formatDate(new Date().toISOString())}
                      </p>
                    </div>
                  </div>
                </div>
              </Card.Content>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-primary-500" />
                  入住确认流程
                </Card.Title>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {currentStep}/4 已完成
                </span>
              </Card.Header>
              <Card.Content>
                <div className="relative">
                  <div className="absolute left-5 top-8 h-[calc(100%-4rem)] w-0.5 bg-gray-200 dark:bg-gray-700" />
                  <div className="space-y-6">
                    {checkinRecord?.steps.map((step, index) => {
                      const isActive = step.id === currentStep + 1;
                      const isCompleted = step.completed;
                      const isLast = index === checkinRecord.steps.length - 1;

                      return (
                        <div key={step.id} className="relative flex items-start gap-4">
                          <div
                            className={cn(
                              'relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all',
                              isCompleted
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                                : isActive
                                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                                  : 'border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800'
                            )}
                          >
                            {getStepIcon(step)}
                          </div>
                          <div className="flex-1 pt-1">
                            <div className="flex items-center justify-between">
                              <p
                                className={cn(
                                  'font-semibold',
                                  isCompleted
                                    ? 'text-green-600 dark:text-green-400'
                                    : isActive
                                      ? 'text-primary-600 dark:text-primary-400'
                                      : 'text-gray-500 dark:text-gray-400'
                                )}
                              >
                                {step.title}
                              </p>
                              {isCompleted && (
                                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                  已完成
                                </span>
                              )}
                              {isActive && checkinRecord.status === 'pending' && (
                                <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-700 dark:bg-primary-900/30 dark:text-primary-400">
                                  进行中
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              {step.id === 1 && '验证您的学生身份信息'}
                              {step.id === 2 && '确认入住单信息和房间分配'}
                              {step.id === 3 && '领取宿舍钥匙和门禁卡'}
                              {step.id === 4 && '完成入住登记，正式入住'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {checkinRecord?.status === 'pending' && (
                  <div className="mt-8 flex gap-3">
                    <button
                      onClick={handleNextStep}
                      disabled={isProcessing || currentStep >= 4}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-3 font-medium text-white shadow-lg shadow-primary-500/30 transition-all hover:from-primary-600 hover:to-primary-700 hover:shadow-xl hover:shadow-primary-500/40 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <>
                          <RefreshCw className="h-5 w-5 animate-spin" />
                          处理中...
                        </>
                      ) : currentStep === 3 ? (
                        <>
                          <Check className="h-5 w-5" />
                          完成入住
                        </>
                      ) : (
                        <>
                          下一步
                          <ChevronRight className="h-5 w-5" />
                        </>
                      )}
                    </button>
                  </div>
                )}

                {checkinRecord?.status === 'completed' && (
                  <div className="mt-8">
                    <div className="flex items-center justify-center gap-3 rounded-xl border-2 border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
                      <CheckCircle2 className="h-8 w-8 text-green-500" />
                      <div>
                        <p className="font-semibold text-green-800 dark:text-green-400">
                          恭喜！您已完成入住登记
                        </p>
                        <p className="text-sm text-green-600 dark:text-green-500">
                          欢迎入住您的新宿舍，祝您生活愉快！
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleReset}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-gray-200 px-6 py-3 font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      <RefreshCw className="h-5 w-5" />
                      重新办理
                    </button>
                  </div>
                )}
              </Card.Content>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <Card.Header>
                <Card.Title className="flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-primary-500" />
                  门禁二维码
                </Card.Title>
              </Card.Header>
              <Card.Content>
                {checkinRecord ? (
                  <div className="flex flex-col items-center">
                    <QRCodeDisplay
                      value={checkinRecord.qrCode}
                      size={180}
                      title="扫码绑定门禁"
                      description="使用校园APP扫描二维码，绑定您的宿舍门禁权限"
                      showActions={true}
                    />
                    <div className="mt-6 w-full space-y-3">
                      <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 dark:bg-amber-900/20">
                        <AlertCircle className="h-5 w-5 shrink-0 text-amber-500" />
                        <p className="text-xs text-amber-700 dark:text-amber-400">
                          二维码有效期为24小时，请在有效期内完成绑定
                        </p>
                      </div>
                      <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                        <Key className="h-5 w-5 shrink-0 text-blue-500" />
                        <p className="text-xs text-blue-700 dark:text-blue-400">
                          绑定成功后，可使用校园卡或手机NFC开门
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                      <QrCode className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                      完成身份验证后生成
                    </p>
                  </div>
                )}
              </Card.Content>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-primary-500" />
                  入住须知
                </Card.Title>
              </Card.Header>
              <Card.Content>
                <ul className="space-y-3">
                  {[
                    '请妥善保管您的钥匙和门禁卡，丢失需赔偿',
                    '宿舍内禁止使用大功率电器，注意用电安全',
                    '保持宿舍整洁，共同维护良好的居住环境',
                    '晚上23:00后请保持安静，不影响他人休息',
                    '如有设施损坏，请及时报修',
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card.Content>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
