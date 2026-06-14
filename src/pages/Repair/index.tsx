import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Wrench,
  ClipboardList,
  List,
  Building2,
  DoorOpen,
  AlertTriangle,
  Camera,
  X,
  Clock,
  User,
  CheckCircle,
  Star,
  Upload,
  Trash2,
  ChevronRight,
  Zap,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useDataStore } from '@/store/useDataStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Card } from '@/components/ui/Card';
import DataTable from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import { cn } from '@/lib/utils';
import type { RepairOrder, TimelineEvent } from '@/types';

const faultTypeOptions = [
  { value: 'electric', label: '电气', icon: Zap },
  { value: 'plumbing', label: '水管', icon: Wrench },
  { value: 'furniture', label: '家具', icon: DoorOpen },
  { value: 'appliance', label: '电器', icon: Wrench },
  { value: 'other', label: '其他', icon: Wrench },
];

const urgencyOptions = [
  { value: 'low', label: '低', color: 'bg-green-500' },
  { value: 'medium', label: '中', color: 'bg-yellow-500' },
  { value: 'high', label: '高', color: 'bg-orange-500' },
  { value: 'urgent', label: '紧急', color: 'bg-red-500' },
];

const statusMap: Record<string, { label: string; type: 'success' | 'error' | 'warning' | 'info' | 'pending' | 'processing' }> = {
  pending: { label: '待派单', type: 'pending' },
  assigned: { label: '已派单', type: 'info' },
  accepted: { label: '处理中', type: 'processing' },
  completed: { label: '已完成', type: 'success' },
  escalated: { label: '已升级', type: 'error' },
};

const tabs = [
  { id: 'apply', label: '我要报修', icon: Wrench, roles: ['student', 'counselor', 'dorm_admin', 'admin'] },
  { id: 'my', label: '我的工单', icon: ClipboardList, roles: ['student', 'counselor', 'dorm_admin', 'admin'] },
  { id: 'all', label: '工单列表', icon: List, roles: ['dorm_admin', 'admin'] },
];

type WorkerSkill = RepairOrder['faultType'];
interface Worker {
  id: string;
  name: string;
  skills: WorkerSkill[];
}
const workers: Worker[] = [
  { id: 'tech001', name: '李师傅', skills: ['electric', 'appliance'] },
  { id: 'tech002', name: '张师傅', skills: ['plumbing', 'furniture'] },
  { id: 'tech003', name: '王师傅', skills: ['other', 'furniture', 'appliance'] },
];

const ESCALATE_THRESHOLD_MS = 2 * 60 * 60 * 1000;
const DEMO_THRESHOLD_MS = 20 * 1000;

const assignWorker = (faultType: RepairOrder['faultType']) => {
  const matched = workers.find(w => w.skills.includes(faultType));
  if (matched) return matched;
  const roundRobinIndex = Math.floor(Math.random() * workers.length);
  return workers[roundRobinIndex];
};

const generateId = () => Math.random().toString(36).substring(2, 11);

export default function Repair() {
  const { repairOrders, dormitories, addRepairOrder, updateRepairOrder, allocationResults, checkoutApps } = useDataStore();
  const { currentUser, hasPermission } = useAuthStore();
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'dorm_admin';
  const [activeTab, setActiveTab] = useState('apply');
  const [selectedOrder, setSelectedOrder] = useState<RepairOrder | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [repairNote, setRepairNote] = useState('');
  const [demoMode, setDemoMode] = useState(true);
  const [, forceUpdate] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const [formData, setFormData] = useState({
    building: '',
    roomNumber: '',
    faultType: '' as RepairOrder['faultType'] | '',
    description: '',
    urgency: 'medium' as RepairOrder['urgency'],
    photos: [] as string[],
  });

  const threshold = demoMode ? DEMO_THRESHOLD_MS : ESCALATE_THRESHOLD_MS;

  const checkAndEscalateOrders = () => {
    const now = new Date();
    repairOrders.forEach((order) => {
      if (order.status === 'assigned' && !order.isEscalated) {
        const createTime = new Date(order.createTime).getTime();
        const elapsed = now.getTime() - createTime;
        if (elapsed > threshold) {
          updateRepairOrder(order.id, {
            status: 'escalated',
            isEscalated: true,
            escalateTime: now.toISOString(),
            escalateReason: demoMode
              ? '超过20秒未接单（演示模式），已自动升级主管'
              : '超过2小时未接单，已自动升级主管',
          });
        }
      }
    });
  };

  useEffect(() => {
    checkAndEscalateOrders();
    intervalRef.current = window.setInterval(() => {
      checkAndEscalateOrders();
      forceUpdate((n) => n + 1);
    }, 1000);
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, [repairOrders, demoMode]);

  const availableTabs = useMemo(() => {
    if (!currentUser) return [];
    return tabs.filter(tab => tab.roles.includes(currentUser.role));
  }, [currentUser]);

  const buildings = useMemo(() => {
    const set = new Set(dormitories.map(d => d.buildingName));
    return Array.from(set);
  }, [dormitories]);

  const rooms = useMemo(() => {
    if (!formData.building) return [];
    return dormitories
      .filter(d => d.buildingName === formData.building)
      .map(d => d.roomNumber);
  }, [dormitories, formData.building]);

  const myDormInfo = useMemo(() => {
    if (!currentUser) return null;
    const uid = currentUser.studentId || currentUser.id;

    const completedCheckouts = checkoutApps
      .filter((c) => c.studentId === uid && c.status === 'completed')
      .sort((a, b) => new Date(b.applyDate).getTime() - new Date(a.applyDate).getTime());
    const latestCheckoutTime = completedCheckouts[0]
      ? new Date(completedCheckouts[0].applyDate).getTime()
      : 0;

    const confirmedAllocations = allocationResults
      .filter((a) => a.studentId === uid && a.status === 'confirmed')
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

  useEffect(() => {
    if (myDormInfo) {
      if (!formData.building || !formData.roomNumber ||
          formData.building !== myDormInfo.building ||
          formData.roomNumber !== myDormInfo.roomNumber) {
        setFormData(prev => ({
          ...prev,
          building: myDormInfo.building,
          roomNumber: myDormInfo.roomNumber,
        }));
      }
    }
  }, [myDormInfo]);

  const checkIsEscalated = (order: RepairOrder) => {
    if (order.isEscalated) return true;
    if (order.status !== 'assigned') return false;
    const createTime = new Date(order.createTime).getTime();
    const now = Date.now();
    return now - createTime > threshold;
  };

  const isAssignedWorker = (order: RepairOrder) => {
    if (!currentUser) return false;
    return order.workerId === currentUser.id || order.assignedWorker === currentUser.name;
  };

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'student') {
      return repairOrders.filter(o => o.studentId === currentUser.studentId || o.studentId === currentUser.id);
    }
    if (currentUser.role === 'dorm_admin' || currentUser.role === 'admin') {
      return repairOrders;
    }
    return repairOrders.filter(o => o.assignedWorker === currentUser.name);
  }, [repairOrders, currentUser]);

  const handlePhotoUpload = () => {
    const mockPhotos = [
      'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    ];
    const randomPhoto = mockPhotos[Math.floor(Math.random() * mockPhotos.length)];
    setFormData(prev => ({
      ...prev,
      photos: [...prev.photos, randomPhoto],
    }));
  };

  const removePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = () => {
    if (!formData.building || !formData.roomNumber || !formData.faultType || !formData.description) {
      alert('请填写完整信息');
      return;
    }
    if (!currentUser) return;

    const now = new Date().toISOString();
    const worker = assignWorker(formData.faultType as RepairOrder['faultType']);

    const newOrder: Omit<RepairOrder, 'id'> = {
      studentId: currentUser.studentId || currentUser.id,
      studentName: currentUser.name,
      building: formData.building,
      roomNumber: formData.roomNumber,
      faultType: formData.faultType as RepairOrder['faultType'],
      description: formData.description,
      photos: formData.photos,
      urgency: formData.urgency,
      status: 'assigned',
      assignedWorker: worker.name,
      workerId: worker.id,
      createTime: now,
      repairPhotos: [],
      isEscalated: false,
    };

    addRepairOrder(newOrder);
    setFormData({
      building: '',
      roomNumber: '',
      faultType: '',
      description: '',
      urgency: 'medium',
      photos: [],
    });
    setActiveTab('my');
    alert(`报修申请已提交，已派单给${worker.name}`);
  };

  const handleAcceptOrder = (order: RepairOrder) => {
    if (!currentUser) return;
    if (!isAssignedWorker(order)) {
      alert(`该工单已派给${order.assignedWorker}，只有该维修员本人才能接单`);
      return;
    }
    updateRepairOrder(order.id, {
      status: 'accepted',
      acceptTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
    });
    setDetailModalOpen(false);
  };

  const handleCompleteOrder = (order: RepairOrder) => {
    if (!repairNote) {
      alert('请填写维修备注');
      return;
    }
    if (!currentUser) return;
    if (!isAssignedWorker(order)) {
      alert(`该工单由${order.assignedWorker}负责处理，只有该维修员本人才能完成`);
      return;
    }
    updateRepairOrder(order.id, {
      status: 'completed',
      completeTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      repairNote,
      repairPhotos: [
        'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=300&fit=crop',
      ],
    });
    setRepairNote('');
    setDetailModalOpen(false);
  };

  const handleRateOrder = (order: RepairOrder) => {
    if (rating === 0) {
      alert('请选择评分');
      return;
    }
    updateRepairOrder(order.id, {
      rating,
      feedback,
    });
    setRating(0);
    setFeedback('');
    setDetailModalOpen(false);
  };

  const getTimeline = (order: RepairOrder): TimelineEvent[] => {
    const events: TimelineEvent[] = [];

    events.push({
      time: order.createTime,
      status: 'created',
      description: '工单创建',
      operator: order.studentName,
    });

    if (order.assignedWorker) {
      events.push({
        time: order.createTime,
        status: 'assigned',
        description: `已派单给 ${order.assignedWorker}`,
        operator: '系统自动派单',
      });
    }

    if (order.acceptTime && (order.status === 'accepted' || order.status === 'completed')) {
      events.push({
        time: order.acceptTime,
        status: 'accepted',
        description: '维修员接单',
        operator: order.assignedWorker,
      });
    }

    if (order.isEscalated || checkIsEscalated(order)) {
      events.push({
        time: order.escalateTime || new Date().toISOString(),
        status: 'escalated',
        description: order.escalateReason || '工单已升级',
        operator: '系统',
      });
    }

    if (order.status === 'completed' && order.completeTime) {
      events.push({
        time: order.completeTime,
        status: 'completed',
        description: '维修完成',
        operator: order.assignedWorker,
      });
    }

    return events.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
  };

  const columns = [
    {
      key: 'building',
      title: '位置',
      render: (_: unknown, row: RepairOrder) => `${row.building} ${row.roomNumber}`,
    },
    {
      key: 'faultType',
      title: '故障类型',
      render: (value: string) => {
        const type = faultTypeOptions.find(t => t.value === value);
        return type?.label || value;
      },
    },
    {
      key: 'description',
      title: '故障描述',
      width: '200px',
      render: (value: string) => (
        <span className="line-clamp-2">{value}</span>
      ),
    },
    {
      key: 'urgency',
      title: '紧急程度',
      align: 'center' as const,
      render: (value: string) => {
        const urgency = urgencyOptions.find(u => u.value === value);
        return (
          <span className="inline-flex items-center gap-1">
            <span className={cn('h-2 w-2 rounded-full', urgency?.color)} />
            {urgency?.label}
          </span>
        );
      },
    },
    {
      key: 'status',
      title: '状态',
      align: 'center' as const,
      render: (value: string, row: RepairOrder) => {
        const status = statusMap[value];
        const isEscalated = checkIsEscalated(row);
        return (
          <div className="flex items-center gap-2 justify-center">
            <StatusBadge status={status.type} text={status.label} />
            {isEscalated && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-400">
                <AlertTriangle className="h-3 w-3" />
                已升级
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'createTime',
      title: '创建时间',
      sortable: true,
    },
  ];

  const rowActions = (row: RepairOrder) => (
    <button
      onClick={(e) => {
        e.stopPropagation();
        setSelectedOrder(row);
        setDetailModalOpen(true);
      }}
      className="rounded-lg px-3 py-1 text-sm text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-900/20"
    >
      查看详情
    </button>
  );

  const renderApplyForm = () => (
    <div className="max-w-3xl mx-auto">
      <Card>
        <Card.Header>
          <Card.Title>报修申请</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Building2 className="inline h-4 w-4 mr-1" />
                  楼栋
                </label>
                <select
                  value={formData.building}
                  onChange={(e) => setFormData(prev => ({ ...prev, building: e.target.value, roomNumber: '' }))}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                >
                  <option value="">请选择楼栋</option>
                  {buildings.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <DoorOpen className="inline h-4 w-4 mr-1" />
                  房间号
                </label>
                <select
                  value={formData.roomNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, roomNumber: e.target.value }))}
                  disabled={!formData.building}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 disabled:opacity-50"
                >
                  <option value="">请选择房间</option>
                  {rooms.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                故障类型
              </label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {faultTypeOptions.map(type => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.value}
                      onClick={() => setFormData(prev => ({ ...prev, faultType: type.value as RepairOrder['faultType'] }))}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                        formData.faultType === type.value
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                          : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                      )}
                    >
                      <Icon className="h-6 w-6" />
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                故障描述
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="请详细描述故障情况..."
                rows={4}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Camera className="inline h-4 w-4 mr-1" />
                照片上传
              </label>
              <div className="flex flex-wrap gap-3">
                {formData.photos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo}
                      alt={`照片 ${index + 1}`}
                      className="h-24 w-24 rounded-xl object-cover"
                    />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={handlePhotoUpload}
                  className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-primary-500 hover:text-primary-500 dark:border-gray-600 dark:text-gray-400"
                >
                  <Upload className="h-6 w-6" />
                  <span className="text-xs">添加照片</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <AlertTriangle className="inline h-4 w-4 mr-1" />
                紧急程度
              </label>
              <div className="flex gap-3">
                {urgencyOptions.map(urgency => (
                  <button
                    key={urgency.value}
                    onClick={() => setFormData(prev => ({ ...prev, urgency: urgency.value as RepairOrder['urgency'] }))}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 rounded-xl border-2 py-3 font-medium transition-all',
                      formData.urgency === urgency.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                    )}
                  >
                    <span className={cn('h-3 w-3 rounded-full', urgency.color)} />
                    {urgency.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card.Content>
        <Card.Footer className="flex justify-end gap-3">
          <button
            onClick={() => setFormData({
              building: '',
              roomNumber: '',
              faultType: '',
              description: '',
              urgency: 'medium',
              photos: [],
            })}
            className="rounded-xl border border-gray-200 px-6 py-2.5 font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            重置
          </button>
          <button
            onClick={handleSubmit}
            className="rounded-xl bg-primary-500 px-6 py-2.5 font-medium text-white hover:bg-primary-600"
          >
            提交报修
          </button>
        </Card.Footer>
      </Card>
    </div>
  );

  const renderOrderList = (orders: RepairOrder[], showAll: boolean = false) => (
    <div className="space-y-4">
      {isAdmin && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            共 {orders.length} 条工单，其中已升级：{orders.filter(o => o.isEscalated || checkIsEscalated(o)).length} 条
          </div>
          <button
            onClick={() => setDemoMode(!demoMode)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            {demoMode ? (
              <>
                <ToggleRight className="h-4 w-4 text-primary-500" />
                演示模式（20秒升级）
              </>
            ) : (
              <>
                <ToggleLeft className="h-4 w-4 text-gray-400" />
                正常模式（2小时升级）
              </>
            )}
          </button>
        </div>
      )}
      <DataTable
        columns={columns}
        data={orders}
        searchable
        searchKeys={['building', 'roomNumber', 'faultType', 'description']}
        pagination
        pageSize={10}
        rowActions={rowActions}
        onRowClick={(row) => {
          setSelectedOrder(row);
          setDetailModalOpen(true);
        }}
        emptyText={showAll ? '暂无工单' : '暂无我的工单'}
        getRowClassName={(row) => {
          const isEsc = row.isEscalated || checkIsEscalated(row);
          if (isEsc) {
            return 'border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-900/10';
          }
          return '';
        }}
      />
    </div>
  );

  const renderDetailModal = () => {
    if (!selectedOrder) return null;
    const timeline = getTimeline(selectedOrder);
    const isEscalated = checkIsEscalated(selectedOrder);
    const status = statusMap[selectedOrder.status];
    const urgency = urgencyOptions.find(u => u.value === selectedOrder.urgency);
    const faultType = faultTypeOptions.find(t => t.value === selectedOrder.faultType);

    return (
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="工单详情"
        size="lg"
        footer={
          <div className="flex justify-end gap-3">
            {selectedOrder.status === 'assigned' && (
              isAssignedWorker(selectedOrder) ? (
                <button
                  onClick={() => handleAcceptOrder(selectedOrder)}
                  className="rounded-xl bg-primary-500 px-6 py-2.5 font-medium text-white hover:bg-primary-600"
                >
                  {selectedOrder.assignedWorker} 接单
                </button>
              ) : isAdmin ? (
                <div className="relative group">
                  <button
                    disabled
                    className="rounded-xl bg-gray-400 px-6 py-2.5 font-medium text-white cursor-not-allowed opacity-60"
                  >
                    {selectedOrder.assignedWorker} 接单
                  </button>
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap z-50">
                    仅被派单的维修员本人操作
                  </div>
                </div>
              ) : null
            )}
            {selectedOrder.status === 'accepted' && (
              isAssignedWorker(selectedOrder) ? (
                <div className="flex flex-col gap-3 w-full">
                  <textarea
                    value={repairNote}
                    onChange={(e) => setRepairNote(e.target.value)}
                    placeholder="请填写维修备注..."
                    rows={2}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 resize-none"
                  />
                  <button
                    onClick={() => handleCompleteOrder(selectedOrder)}
                    className="rounded-xl bg-green-500 px-6 py-2.5 font-medium text-white hover:bg-green-600"
                  >
                    完成维修
                  </button>
                </div>
              ) : isAdmin ? (
                <div className="flex flex-col gap-3 w-full">
                  <textarea
                    value={repairNote}
                    disabled
                    placeholder="请填写维修备注..."
                    rows={2}
                    className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-gray-500 resize-none cursor-not-allowed dark:bg-gray-700 dark:text-gray-500"
                  />
                  <div className="relative group">
                    <button
                      disabled
                      className="w-full rounded-xl bg-gray-400 px-6 py-2.5 font-medium text-white cursor-not-allowed opacity-60"
                    >
                      完成维修
                    </button>
                    <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap z-50">
                      仅被派单的维修员本人操作
                    </div>
                  </div>
                </div>
              ) : null
            )}
            {currentUser?.role === 'student' && selectedOrder.status === 'completed' && !selectedOrder.rating && (
              <div className="flex flex-col gap-3 w-full">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">评分：</span>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={cn(
                          'h-6 w-6 transition-colors',
                          star <= rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300 dark:text-gray-600'
                        )}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="请填写评价（选填）..."
                  rows={2}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 resize-none"
                />
                <button
                  onClick={() => handleRateOrder(selectedOrder)}
                  className="rounded-xl bg-primary-500 px-6 py-2.5 font-medium text-white hover:bg-primary-600"
                >
                  提交评价
                </button>
              </div>
            )}
            <button
              onClick={() => setDetailModalOpen(false)}
              className="rounded-xl border border-gray-200 px-6 py-2.5 font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              关闭
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  工单 #{selectedOrder.id}
                </h3>
                <StatusBadge status={status.type} text={status.label} />
                {isEscalated && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-400">
                    <AlertTriangle className="h-3 w-3" />
                    已升级
                  </span>
                )}
              </div>
              <p className="text-gray-500 dark:text-gray-400">
                创建于 {selectedOrder.createTime}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm dark:bg-gray-700">
              <span className={cn('h-2 w-2 rounded-full', urgency?.color)} />
              {urgency?.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">报修人</div>
              <div className="flex items-center gap-2 font-medium">
                <User className="h-4 w-4" />
                {selectedOrder.studentName}
              </div>
            </div>
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">位置</div>
              <div className="flex items-center gap-2 font-medium">
                <Building2 className="h-4 w-4" />
                {selectedOrder.building} {selectedOrder.roomNumber}
              </div>
            </div>
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">故障类型</div>
              <div className="font-medium">{faultType?.label || selectedOrder.faultType}</div>
            </div>
            {selectedOrder.assignedWorker && (
              <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">维修员</div>
                <div className="flex items-center gap-2 font-medium">
                  <Wrench className="h-4 w-4" />
                  {selectedOrder.assignedWorker}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">故障描述</div>
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
              {selectedOrder.description}
            </div>
          </div>

          {selectedOrder.photos.length > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">故障照片</div>
              <div className="flex flex-wrap gap-3">
                {selectedOrder.photos.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`故障照片 ${index + 1}`}
                    className="h-24 w-24 rounded-xl object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          {selectedOrder.repairPhotos.length > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">修复照片</div>
              <div className="flex flex-wrap gap-3">
                {selectedOrder.repairPhotos.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`修复照片 ${index + 1}`}
                    className="h-24 w-24 rounded-xl object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          {selectedOrder.repairNote && (
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">维修备注</div>
              <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                {selectedOrder.repairNote}
              </div>
            </div>
          )}

          {selectedOrder.rating && (
            <div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">用户评价</div>
              <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                <div className="flex items-center gap-2 mb-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star
                      key={star}
                      className={cn(
                        'h-5 w-5',
                        star <= selectedOrder.rating!
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300 dark:text-gray-600'
                      )}
                    />
                  ))}
                </div>
                {selectedOrder.feedback && (
                  <p className="text-gray-600 dark:text-gray-400">{selectedOrder.feedback}</p>
                )}
              </div>
            </div>
          )}

          <div>
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">处理进度</div>
            <div className="relative pl-8">
              {timeline.map((event, index) => (
                <div key={index} className="relative pb-6 last:pb-0">
                  {index < timeline.length - 1 && (
                    <div className="absolute left-[-1.125rem] top-3 h-full w-0.5 bg-gray-200 dark:bg-gray-600" />
                  )}
                  <div className="absolute left-[-1.125rem] top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-primary-500 dark:border-gray-800">
                    {event.status === 'completed' ? (
                      <CheckCircle className="h-3 w-3 text-white" />
                    ) : event.status === 'escalated' ? (
                      <AlertTriangle className="h-3 w-3 text-white" />
                    ) : (
                      <Clock className="h-3 w-3 text-white" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-gray-100">{event.description}</span>
                    {event.operator && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        - {event.operator}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {event.time}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 border-b border-gray-200 dark:border-gray-700">
        {availableTabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 border-b-2 px-4 py-3 font-medium transition-colors',
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              )}
            >
              <Icon className="h-5 w-5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'apply' && renderApplyForm()}
      {activeTab === 'my' && renderOrderList(myOrders)}
      {activeTab === 'all' && hasPermission('dorm_admin') && renderOrderList(repairOrders, true)}

      {renderDetailModal()}
    </div>
  );
}
