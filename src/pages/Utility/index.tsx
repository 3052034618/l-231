import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  FileText,
  Settings,
  Calendar,
  Zap,
  Droplets,
  CreditCard,
  AlertTriangle,
  Lock,
  CheckCircle,
  Clock,
  Bell,
  Download,
  Plus,
  BarChart3,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Card from '@/components/ui/Card';
import DataTable from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import { useAuthStore } from '@/store/useAuthStore';
import { useDataStore } from '@/store/useDataStore';
import type { UtilityBill } from '@/types';
import { exportMonthlyReport } from '@/services/exportService';

type TabType = 'bills' | 'manage';

const statusMap: Record<UtilityBill['status'], { text: string; type: 'success' | 'warning' | 'error' }> = {
  paid: { text: '已缴费', type: 'success' },
  pending: { text: '待缴费', type: 'warning' },
  overdue: { text: '已逾期', type: 'error' },
};

function getDaysOverdue(dueDate: string): number {
  const now = new Date();
  const due = new Date(dueDate);
  const diff = now.getTime() - due.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function generateTrendData() {
  const months = [];
  const electricData = [];
  const waterData = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
    electricData.push(Math.round((80 + Math.random() * 80) * 10) / 10);
    waterData.push(Math.round((3 + Math.random() * 5) * 10) / 10);
  }

  return { months, electricData, waterData };
}

function generateBuildingUsageData() {
  const buildings = ['1号楼', '2号楼', '3号楼', '4号楼', '5号楼', '6号楼'];
  const electricData = buildings.map(() => Math.round((90 + Math.random() * 60) * 10) / 10);
  const waterData = buildings.map(() => Math.round((4 + Math.random() * 4) * 10) / 10);
  return { buildings, electricData, waterData };
}

export default function UtilityPage() {
  const { currentUser } = useAuthStore();
  const { utilityBills, dormitories, addUtilityBill, updateUtilityBill, allocationResults, checkinRecords, checkoutApps } = useDataStore();
  const navigate = useNavigate();
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'dorm_admin';
  const [activeTab, setActiveTab] = useState<TabType>(isAdmin ? 'bills' : 'bills');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState<UtilityBill | null>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generateMonth, setGenerateMonth] = useState(new Date().toISOString().slice(0, 7));
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [noticeType, setNoticeType] = useState<'overdue' | 'all'>('overdue');

  const trendData = useMemo(() => generateTrendData(), []);
  const buildingData = useMemo(() => generateBuildingUsageData(), []);

  const months = useMemo(() => {
    const ms = new Set(utilityBills.map((b) => b.month));
    return Array.from(ms).sort().reverse();
  }, [utilityBills]);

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

  const myBills = useMemo(() => {
    if (!currentUser || !myDormInfo) return [];
    let bills = utilityBills.filter(
      (b) => b.roomNumber === myDormInfo.roomNumber && b.building === myDormInfo.building
    );
    if (selectedMonth !== 'all') {
      bills = bills.filter((b) => b.month === selectedMonth);
    }
    return bills.sort((a, b) => b.month.localeCompare(a.month));
  }, [currentUser, selectedMonth, utilityBills, myDormInfo]);

  const allBills = useMemo(() => {
    let bills = [...utilityBills];
    if (selectedMonth !== 'all') {
      bills = bills.filter((b) => b.month === selectedMonth);
    }
    return bills.sort((a, b) => b.month.localeCompare(a.month));
  }, [selectedMonth, utilityBills]);

  const hasOverdueBills = myBills.some((b) => b.status === 'overdue');
  const hasAccessSuspended = myBills.some((b) => b.status === 'overdue' && getDaysOverdue(b.dueDate) > 15);

  const trendChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    legend: {
      data: ['用电量', '用水量'],
      top: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trendData.months,
    },
    yAxis: [
      {
        type: 'value',
        name: '用电量(度)',
        position: 'left',
        axisLine: { lineStyle: { color: '#f59e0b' } },
        axisLabel: { formatter: '{value}度' },
      },
      {
        type: 'value',
        name: '用水量(吨)',
        position: 'right',
        axisLine: { lineStyle: { color: '#3b82f6' } },
        axisLabel: { formatter: '{value}吨' },
      },
    ],
    series: [
      {
        name: '用电量',
        type: 'line',
        smooth: true,
        yAxisIndex: 0,
        itemStyle: { color: '#f59e0b' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(245, 158, 11, 0.3)' },
              { offset: 1, color: 'rgba(245, 158, 11, 0)' },
            ],
          },
        },
        data: trendData.electricData,
      },
      {
        name: '用水量',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        itemStyle: { color: '#3b82f6' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0)' },
            ],
          },
        },
        data: trendData.waterData,
      },
    ],
  };

  const buildingChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: {
      data: ['平均用电量', '平均用水量'],
      top: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: buildingData.buildings,
      axisLabel: { interval: 0 },
    },
    yAxis: [
      {
        type: 'value',
        name: '用电量(度)',
        position: 'left',
        axisLine: { lineStyle: { color: '#f59e0b' } },
        axisLabel: { formatter: '{value}度' },
      },
      {
        type: 'value',
        name: '用水量(吨)',
        position: 'right',
        axisLine: { lineStyle: { color: '#3b82f6' } },
        axisLabel: { formatter: '{value}吨' },
      },
    ],
    series: [
      {
        name: '平均用电量',
        type: 'bar',
        yAxisIndex: 0,
        itemStyle: { color: '#f59e0b', borderRadius: [4, 4, 0, 0] },
        data: buildingData.electricData,
      },
      {
        name: '平均用水量',
        type: 'bar',
        yAxisIndex: 1,
        itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] },
        data: buildingData.waterData,
      },
    ],
  };

  const handlePayment = (bill: UtilityBill) => {
    setSelectedBill(bill);
    setShowPaymentModal(true);
  };

  const confirmPayment = () => {
    if (selectedBill) {
      updateUtilityBill(selectedBill.id, {
        status: 'paid',
        paidDate: new Date().toISOString(),
      });
    }
    setShowPaymentModal(false);
    setSelectedBill(null);
  };

  const handleGenerateBills = () => {
    const monthStr = generateMonth;
    const dueDate = new Date(`${monthStr}-25T23:59:59Z`).toISOString();

    const processedRooms = new Set<string>();

    dormitories.forEach((dorm) => {
      const roomKey = `${dorm.buildingName}-${dorm.roomNumber}`;
      if (processedRooms.has(roomKey)) return;
      processedRooms.add(roomKey);

      const existingBill = utilityBills.find(
        (b) => b.building === dorm.buildingName && b.roomNumber === dorm.roomNumber && b.month === monthStr
      );
      if (existingBill) return;

      const waterUsage = Math.round((3 + Math.random() * 7) * 10) / 10;
      const electricityUsage = Math.round((50 + Math.random() * 150) * 10) / 10;
      const waterCost = Math.round(waterUsage * 4.5 * 100) / 100;
      const electricityCost = Math.round(electricityUsage * 0.58 * 100) / 100;
      const totalCost = Math.round((waterCost + electricityCost) * 100) / 100;

      addUtilityBill({
        building: dorm.buildingName,
        roomNumber: dorm.roomNumber,
        month: monthStr,
        electricityUsage,
        waterUsage,
        electricityCost,
        waterCost,
        totalCost,
        status: 'pending',
        dueDate,
      });
    });

    setShowGenerateModal(false);
  };

  const handleSendNotice = () => {
    setShowNoticeModal(false);
  };

  const columns = [
    { key: 'id', title: '账单编号', sortable: true },
    { key: 'building', title: '楼栋', sortable: true },
    { key: 'roomNumber', title: '寝室', sortable: true },
    { key: 'month', title: '月份', sortable: true },
    {
      key: 'electricityUsage',
      title: '用电量(度)',
      sortable: true,
      align: 'right' as const,
      render: (v: number) => v.toFixed(1),
    },
    {
      key: 'waterUsage',
      title: '用水量(吨)',
      sortable: true,
      align: 'right' as const,
      render: (v: number) => v.toFixed(1),
    },
    {
      key: 'totalCost',
      title: '合计(元)',
      sortable: true,
      align: 'right' as const,
      render: (v: number) => `¥${v.toFixed(2)}`,
    },
    {
      key: 'status',
      title: '状态',
      sortable: true,
      render: (v: UtilityBill['status']) => (
        <StatusBadge status={statusMap[v].type} text={statusMap[v].text} />
      ),
    },
    {
      key: 'dueDate',
      title: '截止日期',
      sortable: true,
      render: (v: string) => new Date(v).toLocaleDateString('zh-CN'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">水电计费</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">查询和管理水电费用账单</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">全部月份</option>
              {months.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <button
            onClick={() => exportMonthlyReport(selectedMonth === 'all' ? undefined : selectedMonth)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Download className="h-4 w-4" />
            导出报告
          </button>
        </div>
      </div>

      {isAdmin && (
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('bills')}
            className={cn(
              'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'bills'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            )}
          >
            <FileText className="h-4 w-4" />
            我的账单
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={cn(
              'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === 'manage'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            )}
          >
            <Settings className="h-4 w-4" />
            账单管理
          </button>
        </div>
      )}

      {hasAccessSuspended && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-900/20">
          <Lock className="h-6 w-6 text-red-500" />
          <div>
            <p className="font-semibold text-red-700 dark:text-red-400">门禁权限已暂停</p>
            <p className="text-sm text-red-600 dark:text-red-300">
              您有欠费超过15天的账单，门禁权限已被暂停。请尽快缴费以恢复权限。
            </p>
          </div>
        </div>
      )}

      {hasOverdueBills && !hasAccessSuspended && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-900/20">
          <AlertTriangle className="h-6 w-6 text-amber-500" />
          <div>
            <p className="font-semibold text-amber-700 dark:text-amber-400">催缴通知</p>
            <p className="text-sm text-amber-600 dark:text-amber-300">
              您有逾期未缴的账单，请在15天内完成缴费，逾期超过15天将暂停门禁权限。
            </p>
          </div>
        </div>
      )}

      {activeTab === 'bills' && (
        <div className="space-y-6">
          {!myDormInfo ? (
            <Card>
              <Card.Content className="py-12 text-center space-y-4">
                <FileText className="mx-auto h-12 w-12 text-gray-300" />
                <div>
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">暂无入住信息</p>
                  <p className="mt-2 text-sm text-gray-500">完成宿舍分配后才能查看水电账单</p>
                </div>
                <button
                  onClick={() => navigate('/allocation')}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600"
                >
                  前往宿舍分配
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Card.Content>
            </Card>
          ) : (
            <>
              <p className="text-sm text-gray-500">当前寝室：{myDormInfo.building} {myDormInfo.roomNumber}室</p>
              {myBills.length === 0 ? (
                <Card>
                  <Card.Content className="py-12 text-center">
                    <FileText className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-4 text-gray-500">暂无账单记录</p>
                  </Card.Content>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {myBills.map((bill) => {
                    const daysOverdue = getDaysOverdue(bill.dueDate);
                    const isOverdue = bill.status === 'overdue';
                    const isHighRisk = isOverdue && daysOverdue > 15;

                    return (
                      <Card
                        key={bill.id}
                        className={cn(
                          'transition-all',
                          isHighRisk && 'border-red-300 ring-2 ring-red-100 dark:border-red-700 dark:ring-red-900/30',
                          isOverdue && !isHighRisk && 'border-amber-300 dark:border-amber-700'
                        )}
                        hover
                      >
                        <Card.Header>
                          <Card.Title className="flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-primary-500" />
                            {bill.month}
                          </Card.Title>
                          <StatusBadge
                            status={statusMap[bill.status].type}
                            text={statusMap[bill.status].text}
                          />
                        </Card.Header>
                        <Card.Content className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-900/20">
                                <Zap className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">用电量</p>
                                <p className="font-semibold text-gray-900 dark:text-gray-100">
                                  {bill.electricityUsage.toFixed(1)}度
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-500 dark:bg-blue-900/20">
                                <Droplets className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">用水量</p>
                                <p className="font-semibold text-gray-900 dark:text-gray-100">
                                  {bill.waterUsage.toFixed(1)}吨
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500 dark:text-gray-400">电费</span>
                              <span className="font-medium text-gray-900 dark:text-gray-100">
                                ¥{bill.electricityCost.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500 dark:text-gray-400">水费</span>
                              <span className="font-medium text-gray-900 dark:text-gray-100">
                                ¥{bill.waterCost.toFixed(2)}
                              </span>
                            </div>
                            <div className="border-t border-gray-200 pt-2 dark:border-gray-600">
                              <div className="flex justify-between">
                                <span className="font-medium text-gray-700 dark:text-gray-300">总计</span>
                                <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                                  ¥{bill.totalCost.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              截止：{new Date(bill.dueDate).toLocaleDateString('zh-CN')}
                            </div>
                            {isOverdue && (
                              <span className="text-red-500">逾期{daysOverdue}天</span>
                            )}
                          </div>
                        </Card.Content>
                        <Card.Footer>
                          {(bill.status === 'pending' || bill.status === 'overdue') && (
                            <button
                              onClick={() => handlePayment(bill)}
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600"
                            >
                              <CreditCard className="h-4 w-4" />
                              立即缴费
                            </button>
                          )}
                          {bill.status === 'paid' && bill.paidDate && (
                            <div className="flex w-full items-center justify-center gap-2 text-sm text-green-600 dark:text-green-400">
                              <CheckCircle className="h-4 w-4" />
                              已缴费 · {new Date(bill.paidDate).toLocaleDateString('zh-CN')}
                            </div>
                          )}
                        </Card.Footer>
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}

          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary-500" />
                水电用量趋势
              </Card.Title>
              <span className="text-sm text-gray-500">最近6个月</span>
            </Card.Header>
            <Card.Content>
              <ReactECharts option={trendChartOption} style={{ height: 300 }} />
            </Card.Content>
          </Card>
        </div>
      )}

      {activeTab === 'manage' && isAdmin && (
        <div className="space-y-6">
          <div className="flex gap-3">
            <button
              onClick={() => setShowGenerateModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              <Plus className="h-4 w-4" />
              批量生成账单
            </button>
            <button
              onClick={() => setShowNoticeModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Bell className="h-4 w-4" />
              推送催缴通知
            </button>
          </div>

          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary-500" />
                各楼栋平均用量对比
              </Card.Title>
            </Card.Header>
            <Card.Content>
              <ReactECharts option={buildingChartOption} style={{ height: 300 }} />
            </Card.Content>
          </Card>

          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary-500" />
                所有寝室账单
              </Card.Title>
              <span className="text-sm text-gray-500">共 {allBills.length} 条记录</span>
            </Card.Header>
            <Card.Content>
              <DataTable
                columns={columns}
                data={allBills}
                searchable
                searchKeys={['id', 'building', 'roomNumber', 'month']}
                pagination
                pageSize={10}
              />
            </Card.Content>
          </Card>
        </div>
      )}

      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="确认缴费"
        size="sm"
        footer={
          <>
            <button
              onClick={() => setShowPaymentModal(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              取消
            </button>
            <button
              onClick={confirmPayment}
              className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              确认支付
            </button>
          </>
        }
      >
        {selectedBill && (
          <div className="space-y-4">
            <div className="rounded-xl bg-primary-50 p-6 text-center dark:bg-primary-900/20">
              <p className="text-sm text-gray-500 dark:text-gray-400">应付金额</p>
              <p className="mt-2 text-4xl font-bold text-primary-600 dark:text-primary-400">
                ¥{selectedBill.totalCost.toFixed(2)}
              </p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">账单月份</span>
                <span className="font-medium">{selectedBill.month}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">寝室</span>
                <span className="font-medium">{selectedBill.building} {selectedBill.roomNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">电费</span>
                <span className="font-medium">¥{selectedBill.electricityCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">水费</span>
                <span className="font-medium">¥{selectedBill.waterCost.toFixed(2)}</span>
              </div>
            </div>
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                模拟支付：点击确认支付后将模拟完成支付流程
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        title="批量生成账单"
        size="sm"
        footer={
          <>
            <button
              onClick={() => setShowGenerateModal(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              取消
            </button>
            <button
              onClick={handleGenerateBills}
              className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              生成账单
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              账单月份
            </label>
            <input
              type="month"
              value={generateMonth}
              onChange={(e) => setGenerateMonth(e.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
          <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-900/20">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              系统将为所有楼栋的所有寝室生成{generateMonth}月份的水电账单。
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showNoticeModal}
        onClose={() => setShowNoticeModal(false)}
        title="推送催缴通知"
        size="sm"
        footer={
          <>
            <button
              onClick={() => setShowNoticeModal(false)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              取消
            </button>
            <button
              onClick={handleSendNotice}
              className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              发送通知
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              通知范围
            </label>
            <div className="mt-2 space-y-2">
              <label className="flex items-center gap-3 rounded-xl border border-gray-200 p-3 cursor-pointer hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50">
                <input
                  type="radio"
                  name="noticeType"
                  value="overdue"
                  checked={noticeType === 'overdue'}
                  onChange={() => setNoticeType('overdue')}
                  className="h-4 w-4 text-primary-500"
                />
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">仅逾期用户</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    向所有已逾期未缴费的用户发送催缴通知
                  </p>
                </div>
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-gray-200 p-3 cursor-pointer hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50">
                <input
                  type="radio"
                  name="noticeType"
                  value="all"
                  checked={noticeType === 'all'}
                  onChange={() => setNoticeType('all')}
                  className="h-4 w-4 text-primary-500"
                />
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">所有未缴费用户</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    向所有未缴费（包括未到期）的用户发送提醒通知
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
