import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  ListChecks,
  CheckCircle2,
  Circle,
  Calendar,
  User,
  Building,
  Phone,
  BookOpen,
  DollarSign,
  CreditCard,
  Banknote,
  Wallet,
  Check,
  X,
  Eye,
  AlertTriangle,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Card from '@/components/ui/Card';
import DataTable from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import { useAuthStore } from '@/store/useAuthStore';
import { useDataStore } from '@/store/useDataStore';
import type { CheckoutApplication, InspectionItem } from '@/types';

type TabType = 'apply' | 'list';

const steps = [
  { id: 1, name: '申请', icon: FileText },
  { id: 2, name: '查验', icon: Eye },
  { id: 3, name: '结算', icon: DollarSign },
  { id: 4, name: '完成', icon: CheckCircle2 },
];

const reasons = [
  '毕业离校',
  '转学至其他学校',
  '申请走读，回家居住',
  '身体原因，需要家人照顾',
  '参军入伍',
  '其他原因',
];

const defaultInspectionItems: InspectionItem[] = [
  { name: '门窗', isDamaged: false, compensation: 0, remark: '' },
  { name: '床铺', isDamaged: false, compensation: 0, remark: '' },
  { name: '桌椅', isDamaged: false, compensation: 0, remark: '' },
  { name: '电器', isDamaged: false, compensation: 0, remark: '' },
  { name: '衣柜', isDamaged: false, compensation: 0, remark: '' },
  { name: '墙面', isDamaged: false, compensation: 0, remark: '' },
  { name: '地面', isDamaged: false, compensation: 0, remark: '' },
  { name: '钥匙', isDamaged: false, compensation: 0, remark: '' },
];

const statusMap: Record<CheckoutApplication['status'], { text: string; type: 'success' | 'warning' | 'error' | 'info' | 'pending' }> = {
  pending: { text: '待审核', type: 'pending' },
  inspecting: { text: '查验中', type: 'warning' },
  approved: { text: '已通过', type: 'info' },
  completed: { text: '已完成', type: 'success' },
};

export default function CheckoutPage() {
  const { currentUser } = useAuthStore();
  const { checkoutApps, updateCheckoutApp, addCheckoutApp, dormitories, updateDormitory, allocationResults } = useDataStore();
  const navigate = useNavigate();
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'dorm_admin';
  const [activeTab, setActiveTab] = useState<TabType>(isAdmin ? 'list' : 'apply');

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedReason, setSelectedReason] = useState('');
  const [checkoutDate, setCheckoutDate] = useState('');
  const [showInspectModal, setShowInspectModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState<CheckoutApplication | null>(null);
  const [inspectionItems, setInspectionItems] = useState<InspectionItem[]>([]);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [refundMethod, setRefundMethod] = useState<'银行卡' | '支付宝' | '微信'>('银行卡');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const myDormInfo = useMemo(() => {
    if (!currentUser) return null;
    const sid = currentUser.studentId || currentUser.id;

    const completedCheckouts = checkoutApps
      .filter((c) => c.studentId === sid && c.status === 'completed')
      .sort((a, b) => new Date(b.applyDate).getTime() - new Date(a.applyDate).getTime());
    const latestCheckout = completedCheckouts[0];
    const latestCheckoutTime = latestCheckout ? new Date(latestCheckout.applyDate).getTime() : 0;

    const confirmedAllocations = allocationResults
      .filter((a) => a.studentId === sid && a.status === 'confirmed')
      .sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime());
    const latestAllocation = confirmedAllocations[0];

    if (latestAllocation) {
      const allocTime = new Date(latestAllocation.createTime).getTime();
      if (allocTime > latestCheckoutTime) {
        return {
          building: latestAllocation.buildingName,
          roomNumber: latestAllocation.roomNumber,
        };
      }
      return null;
    }

    return null;
  }, [currentUser, allocationResults, checkoutApps]);

  const myApplications = useMemo(() => {
    if (!currentUser) return [];
    return checkoutApps.filter((app) => app.studentId === currentUser.studentId);
  }, [currentUser, checkoutApps]);

  const allApplications = useMemo(() => {
    return [...checkoutApps].sort((a, b) =>
      new Date(b.applyDate).getTime() - new Date(a.applyDate).getTime()
    );
  }, [checkoutApps]);

  const totalCompensation = inspectionItems.reduce((sum, item) => sum + item.compensation, 0);
  const depositAmount = 500;
  const refundAmount = depositAmount - totalCompensation;

  const handleSubmitApplication = () => {
    if (!selectedReason || !checkoutDate) return;
    if (!myDormInfo) return;

    const newApp: Omit<CheckoutApplication, 'id'> = {
      studentId: currentUser?.studentId || '',
      studentName: currentUser?.name || '',
      building: myDormInfo?.building || '',
      roomNumber: myDormInfo?.roomNumber || '',
      applyDate: new Date().toISOString().split('T')[0],
      status: 'pending',
      inspectionItems: [],
      compensationAmount: 0,
      refundAmount: 0,
      refundMethod: '',
    };

    addCheckoutApp(newApp);
    setCurrentStep(2);
  };

  const handleInspect = (app: CheckoutApplication) => {
    setSelectedApp(app);
    setInspectionItems(
      app.inspectionItems.length > 0
        ? app.inspectionItems
        : defaultInspectionItems.map((item) => ({ ...item }))
    );
    setShowInspectModal(true);
  };

  const handleInspectionItemChange = (index: number, field: keyof InspectionItem, value: string | number | boolean) => {
    setInspectionItems((items) =>
      items.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveInspection = () => {
    if (!selectedApp) return;

    updateCheckoutApp(selectedApp.id, {
      inspectionItems,
      compensationAmount: totalCompensation,
      status: 'approved',
    });

    setShowInspectModal(false);
    setShowSettleModal(true);
  };

  const handleSettle = () => {
    if (!selectedApp) return;

    updateCheckoutApp(selectedApp.id, {
      refundAmount,
      refundMethod,
      status: 'completed',
    });

    const dorm = dormitories.find(
      (d) => d.buildingName === selectedApp.building && d.roomNumber === selectedApp.roomNumber
    );
    if (dorm) {
      const bed = dorm.beds.find((b) => b.studentId === selectedApp.studentId);
      if (bed) {
        updateDormitory(dorm.id, {
          beds: dorm.beds.map((b) =>
            b.id === bed.id
              ? { ...b, isOccupied: false, studentId: undefined, studentName: undefined, checkInDate: undefined, isLocked: false }
              : b
          ),
          occupiedBeds: Math.max(0, dorm.occupiedBeds - 1),
        });
      }
    }

    setShowSettleModal(false);
    setShowSuccessModal(true);
  };

  const columns = [
    { key: 'id', title: '申请编号', sortable: true },
    { key: 'studentName', title: '学生姓名', sortable: true },
    { key: 'building', title: '楼栋', sortable: true },
    { key: 'roomNumber', title: '寝室', sortable: true },
    {
      key: 'applyDate',
      title: '申请日期',
      sortable: true,
      render: (v: string) => new Date(v).toLocaleDateString('zh-CN'),
    },
    {
      key: 'status',
      title: '状态',
      sortable: true,
      render: (v: CheckoutApplication['status']) => (
        <StatusBadge status={statusMap[v].type} text={statusMap[v].text} />
      ),
    },
  ];

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;

          return (
            <div key={step.id} className="flex flex-1 flex-col items-center">
              <div className="flex w-full items-center">
                {index > 0 && (
                  <div
                    className={cn(
                      'flex-1 h-1 rounded-full',
                      currentStep > step.id ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'
                    )}
                  />
                )}
                <div
                  className={cn(
                    'flex h-12 w-12 items-center justify-center rounded-full border-2 transition-colors',
                    isCompleted && 'border-primary-500 bg-primary-500 text-white',
                    isActive && 'border-primary-500 bg-white text-primary-500 dark:bg-gray-800',
                    !isCompleted && !isActive && 'border-gray-200 bg-gray-100 text-gray-400 dark:border-gray-700 dark:bg-gray-700'
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <StepIcon className="h-5 w-5" />
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'flex-1 h-1 rounded-full',
                      currentStep > step.id ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'
                    )}
                  />
                )}
              </div>
              <span
                className={cn(
                  'mt-2 text-sm font-medium',
                  isActive && 'text-primary-600 dark:text-primary-400',
                  isCompleted && 'text-primary-600 dark:text-primary-400',
                  !isActive && !isCompleted && 'text-gray-400'
                )}
              >
                {step.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderApplyForm = () => (
    <Card>
      <Card.Header>
        <Card.Title className="flex items-center gap-2">
          <LogOut className="h-5 w-5 text-primary-500" />
          退宿申请
        </Card.Title>
      </Card.Header>
      <Card.Content className="space-y-6">
        {renderStepIndicator()}

        {currentStep === 1 && !myDormInfo && (
          <div className="py-8 text-center space-y-4">
            <Building className="mx-auto h-12 w-12 text-gray-300" />
            <div>
              {allocationResults.some(
                (a) =>
                  (a.studentId === (currentUser?.studentId || currentUser?.id)) &&
                  a.status === 'confirmed'
              ) ? (
                <>
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">您已完成退宿流程</p>
                  <p className="mt-2 text-sm text-gray-500">重新分配宿舍并确认后可再次申请</p>
                </>
              ) : (
                <>
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">尚未分配寝室，无法申请退宿</p>
                  <p className="mt-2 text-sm text-gray-500">请先完成宿舍分配</p>
                </>
              )}
            </div>
            <button
              onClick={() => navigate('/allocation')}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              前往宿舍分配
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {currentStep === 1 && myDormInfo && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <User className="h-4 w-4" />
                  学生姓名
                </label>
                <div className="mt-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-gray-700 dark:border-gray-700 dark:bg-gray-700/50 dark:text-gray-300">
                  {currentUser?.name}
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Building className="h-4 w-4" />
                  入住信息
                </label>
                <div className="mt-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-gray-700 dark:border-gray-700 dark:bg-gray-700/50 dark:text-gray-300">
                  {myDormInfo?.building || '---'} {myDormInfo?.roomNumber || '---'}室
                </div>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <BookOpen className="h-4 w-4" />
                退宿原因
              </label>
              <div className="mt-2 grid gap-3 md:grid-cols-2">
                {reasons.map((reason) => (
                  <label
                    key={reason}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all',
                      selectedReason === reason
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full border-2',
                        selectedReason === reason
                          ? 'border-primary-500'
                          : 'border-gray-300 dark:border-gray-600'
                      )}
                    >
                      {selectedReason === reason && (
                        <div className="h-2.5 w-2.5 rounded-full bg-primary-500" />
                      )}
                    </div>
                    <span className="text-gray-700 dark:text-gray-300">{reason}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <Calendar className="h-4 w-4" />
                预计退宿日期
              </label>
              <input
                type="date"
                value={checkoutDate}
                onChange={(e) => setCheckoutDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
              />
            </div>

            {selectedReason === '其他原因' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  请说明具体原因
                </label>
                <textarea
                  rows={3}
                  placeholder="请详细说明退宿原因..."
                  className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                />
              </div>
            )}

            <div className="flex justify-end pt-4">
              <button
                onClick={handleSubmitApplication}
                disabled={!selectedReason || !checkoutDate}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                提交申请
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {currentStep >= 2 && currentStep < 4 && (
          <div className="space-y-6">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center dark:border-amber-900/50 dark:bg-amber-900/20">
              <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />
              <h3 className="mt-4 text-lg font-semibold text-amber-700 dark:text-amber-400">
                申请已提交
              </h3>
              <p className="mt-2 text-sm text-amber-600 dark:text-amber-300">
                您的退宿申请已提交，请等待管理员审核和查验。审核通过后将进行费用结算。
              </p>
            </div>

            {myApplications.length > 0 && (
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-700/50">
                <h4 className="font-medium text-gray-900 dark:text-gray-100">申请进度</h4>
                <div className="mt-4 space-y-3">
                  {myApplications.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between rounded-lg bg-white p-4 dark:bg-gray-800"
                    >
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          申请编号：{app.id}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          申请日期：{new Date(app.applyDate).toLocaleDateString('zh-CN')}
                        </p>
                      </div>
                      <StatusBadge
                        status={statusMap[app.status].type}
                        text={statusMap[app.status].text}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 4 && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-8 text-center dark:border-green-900/50 dark:bg-green-900/20">
            <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
            <h3 className="mt-4 text-xl font-bold text-green-700 dark:text-green-400">
              退宿已完成
            </h3>
            <p className="mt-2 text-green-600 dark:text-green-300">
              您的退宿流程已全部完成，床位已释放，退款将在3个工作日内到账。
            </p>
          </div>
        )}
      </Card.Content>
    </Card>
  );

  const renderApplicationList = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: '待审核', count: allApplications.filter((a) => a.status === 'pending').length, color: 'pending' },
          { label: '查验中', count: allApplications.filter((a) => a.status === 'inspecting').length, color: 'warning' },
          { label: '已通过', count: allApplications.filter((a) => a.status === 'approved').length, color: 'info' },
          { label: '已完成', count: allApplications.filter((a) => a.status === 'completed').length, color: 'success' },
        ].map((stat) => (
          <Card key={stat.label}>
            <Card.Content className="text-center">
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stat.count}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
            </Card.Content>
          </Card>
        ))}
      </div>

      <Card>
        <Card.Header>
          <Card.Title className="flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-primary-500" />
            退宿申请列表
          </Card.Title>
        </Card.Header>
        <Card.Content>
          <DataTable
            columns={columns}
            data={allApplications}
            searchable
            searchKeys={['id', 'studentName', 'building', 'roomNumber']}
            pagination
            pageSize={10}
            rowActions={(row) => (
              <div className="flex items-center gap-2">
                {row.status === 'pending' && (
                  <button
                    onClick={() => handleInspect(row)}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-600"
                  >
                    <Eye className="h-3 w-3" />
                    查验
                  </button>
                )}
                {row.status === 'approved' && (
                  <button
                    onClick={() => {
                      setSelectedApp(row);
                      setInspectionItems(row.inspectionItems && row.inspectionItems.length > 0
                        ? row.inspectionItems
                        : defaultInspectionItems.map(i => ({...i})));
                      setRefundMethod(row.refundMethod as '银行卡' | '支付宝' | '微信');
                      setShowSettleModal(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-green-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-600"
                  >
                    <DollarSign className="h-3 w-3" />
                    结算
                  </button>
                )}
                {row.status === 'completed' && (
                  <button
                    onClick={() => {
                      setSelectedApp(row);
                      setInspectionItems(row.inspectionItems);
                      setShowSettleModal(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    <Eye className="h-3 w-3" />
                    查看
                  </button>
                )}
              </div>
            )}
          />
        </Card.Content>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">毕业退宿</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          办理退宿手续，完成查验和费用结算
        </p>
      </div>

      {isAdmin && (
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('apply')}
            className={cn(
              'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'apply'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            )}
          >
            <LogOut className="h-4 w-4" />
            退宿申请
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={cn(
              'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'list'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            )}
          >
            <ListChecks className="h-4 w-4" />
            申请列表
          </button>
        </div>
      )}

      {activeTab === 'apply' && renderApplyForm()}
      {activeTab === 'list' && isAdmin && renderApplicationList()}

      <Modal
        isOpen={showInspectModal}
        onClose={() => setShowInspectModal(false)}
        title="退宿查验"
        size="lg"
        footer={
          <>
            <button
              onClick={() => setShowInspectModal(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              取消
            </button>
            <button
              onClick={handleSaveInspection}
              className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              保存查验结果
            </button>
          </>
        }
      >
        {selectedApp && (
          <div className="space-y-6">
            <div className="grid gap-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50 md:grid-cols-2">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">学生姓名</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{selectedApp.studentName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Building className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">寝室</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {selectedApp.building} {selectedApp.roomNumber}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="mb-4 font-medium text-gray-900 dark:text-gray-100">查验清单</h4>
              <div className="space-y-3">
                {inspectionItems.map((item, index) => (
                  <div
                    key={item.name}
                    className={cn(
                      'flex items-center gap-4 rounded-xl border p-4 transition-colors',
                      item.isDamaged
                        ? 'border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-900/20'
                        : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
                    )}
                  >
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={item.isDamaged}
                        onChange={(e) =>
                          handleInspectionItemChange(index, 'isDamaged', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                      />
                      <span className="font-medium text-gray-900 dark:text-gray-100">{item.name}</span>
                    </label>
                    {item.isDamaged && (
                      <>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-red-500" />
                          <input
                            type="number"
                            value={item.compensation}
                            onChange={(e) =>
                              handleInspectionItemChange(index, 'compensation', Number(e.target.value))
                            }
                            placeholder="赔偿金额"
                            className="w-24 rounded-lg border border-gray-300 px-3 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                          />
                          <span className="text-sm text-gray-500">元</span>
                        </div>
                        <input
                          type="text"
                          value={item.remark}
                          onChange={(e) =>
                            handleInspectionItemChange(index, 'remark', e.target.value)
                          }
                          placeholder="备注说明"
                          className="flex-1 rounded-lg border border-gray-300 px-3 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end rounded-xl bg-amber-50 p-4 dark:bg-amber-900/20">
              <div className="text-right">
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  赔偿金额合计
                </p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  ¥{totalCompensation.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showSettleModal}
        onClose={() => setShowSettleModal(false)}
        title="费用结算"
        size="md"
        footer={
          <>
            <button
              onClick={() => setShowSettleModal(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              取消
            </button>
            {selectedApp?.status !== 'completed' && (
              <button
                onClick={handleSettle}
                className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
              >
                确认结算
              </button>
            )}
          </>
        }
      >
        {selectedApp && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400">住宿押金</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">¥{depositAmount.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 dark:text-gray-400">损坏赔偿</span>
                <span className="font-medium text-red-500">-¥{totalCompensation.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 dark:text-gray-100">应退金额</span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                    ¥{refundAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {selectedApp.status !== 'completed' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  退款方式
                </label>
                <div className="mt-3 grid gap-3">
                  {[
                    { value: '银行卡', label: '银行卡', icon: CreditCard },
                    { value: '支付宝', label: '支付宝', icon: Wallet },
                    { value: '微信', label: '微信', icon: Banknote },
                  ].map((method) => {
                    const MethodIcon = method.icon;
                    return (
                      <label
                        key={method.value}
                        className={cn(
                          'flex items-center gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all',
                          refundMethod === method.value
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
                        )}
                      >
                        <MethodIcon
                          className={cn(
                            'h-5 w-5',
                            refundMethod === method.value ? 'text-primary-500' : 'text-gray-400'
                          )}
                        />
                        <span className="font-medium text-gray-900 dark:text-gray-100">{method.label}</span>
                        <Circle
                          className={cn(
                            'ml-auto h-5 w-5',
                            refundMethod === method.value ? 'text-primary-500' : 'text-gray-300'
                          )}
                          fill={refundMethod === method.value ? 'currentColor' : 'none'}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedApp.status === 'completed' && (
              <div className="rounded-xl bg-green-50 p-4 dark:bg-green-900/20">
                <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">结算已完成</span>
                </div>
                <p className="mt-2 text-sm text-green-600 dark:text-green-300">
                  退款方式：{selectedApp.refundMethod}，退款金额：¥{selectedApp.refundAmount.toFixed(2)}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="退宿完成"
        size="sm"
        footer={
          <button
            onClick={() => {
              setShowSuccessModal(false);
              setSelectedApp(null);
            }}
            className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
          >
            完成
          </button>
        }
      >
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
            退宿流程已完成
          </h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            床位已成功释放，退款将在3个工作日内到账。
          </p>
        </div>
      </Modal>
    </div>
  );
}
