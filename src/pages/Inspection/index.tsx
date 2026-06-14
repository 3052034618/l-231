import { useState, useMemo } from 'react';
import {
  QrCode,
  Calendar,
  Building2,
  DoorOpen,
  UserCheck,
  AlertTriangle,
  Camera,
  X,
  Upload,
  Download,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  FileText,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { useDataStore } from '@/store/useDataStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Card } from '@/components/ui/Card';
import DataTable, { Column } from '@/components/ui/DataTable';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import QRCodeDisplay from '@/components/ui/QRCodeDisplay';
import { cn } from '@/lib/utils';
import type { InspectionRecord, Violation, Bed } from '@/types';

const violationTypeOptions = [
  { value: '晚归', label: '晚归', points: 2 },
  { value: '夜不归宿', label: '夜不归宿', points: 5 },
  { value: '使用大功率电器', label: '使用大功率电器', points: 3 },
  { value: '私拉电线', label: '私拉电线', points: 3 },
  { value: '饲养宠物', label: '饲养宠物', points: 2 },
  { value: '大声喧哗扰民', label: '大声喧哗扰民', points: 1 },
  { value: '卫生不达标', label: '卫生不达标', points: 2 },
  { value: '其他', label: '其他', points: 1 },
];

const generateId = () => Math.random().toString(36).substring(2, 11);

export default function Inspection() {
  const { inspections, dormitories, addInspection, updateInspection } = useDataStore();
  const { currentUser } = useAuthStore();
  const [showQRModal, setShowQRModal] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    building: '',
    roomNumber: '',
    presentStudents: [] as string[],
    absentStudents: [] as string[],
    violations: [] as Omit<Violation, 'id'>[],
  });

  const [newViolation, setNewViolation] = useState({
    studentId: '',
    studentName: '',
    type: '',
    points: 0,
    remark: '',
    photos: [] as string[],
  });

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

  const studentsInRoom = useMemo((): Bed[] => {
    if (!formData.building || !formData.roomNumber) return [];
    const dorm = dormitories.find(
      d => d.buildingName === formData.building && d.roomNumber === formData.roomNumber
    );
    return dorm?.beds.filter(b => b.isOccupied) || [];
  }, [dormitories, formData.building, formData.roomNumber]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: { date: string; day: number; isCurrentMonth: boolean; inspections: InspectionRecord[] }[] = [];

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      const date = new Date(year, month - 1, day);
      const dateStr = date.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        day,
        isCurrentMonth: false,
        inspections: inspections.filter(ins => ins.checkTime.startsWith(dateStr)),
      });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateStr = date.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        day: i,
        isCurrentMonth: true,
        inspections: inspections.filter(ins => ins.checkTime.startsWith(dateStr)),
      });
    }

    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      const dateStr = date.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        day: i,
        isCurrentMonth: false,
        inspections: inspections.filter(ins => ins.checkTime.startsWith(dateStr)),
      });
    }

    return days;
  }, [currentMonth, inspections]);

  const violationStats = useMemo(() => {
    const stats: Record<string, {
      id: string;
      studentId: string;
      studentName: string;
      count: number;
      totalPoints: number;
      violations: Violation[];
    }> = {};

    inspections.forEach(ins => {
      ins.violations.forEach(v => {
        if (!stats[v.studentId]) {
          stats[v.studentId] = {
            id: v.studentId,
            studentId: v.studentId,
            studentName: v.studentName,
            count: 0,
            totalPoints: 0,
            violations: [],
          };
        }
        stats[v.studentId].count++;
        stats[v.studentId].totalPoints += v.points;
        stats[v.studentId].violations.push(v);
      });
    });

    return Object.values(stats).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [inspections]);

  const pendingRectifications = useMemo(() => {
    return violationStats.filter(s => s.totalPoints >= 3 || s.count >= 2);
  }, [violationStats]);

  const handleAddPhoto = () => {
    const mockPhotos = [
      'https://images.unsplash.com/photo-1558002038-1055907df827?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop',
    ];
    const randomPhoto = mockPhotos[Math.floor(Math.random() * mockPhotos.length)];
    setNewViolation(prev => ({
      ...prev,
      photos: [...prev.photos, randomPhoto],
    }));
  };

  const removeViolationPhoto = (index: number) => {
    setNewViolation(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleAddViolation = () => {
    if (!newViolation.studentId || !newViolation.type || !newViolation.points) {
      alert('请填写完整违规信息');
      return;
    }

    const violation: Omit<Violation, 'id'> = {
      studentId: newViolation.studentId,
      studentName: newViolation.studentName,
      type: newViolation.type,
      points: newViolation.points,
      remark: newViolation.remark,
      photos: newViolation.photos,
      isRectified: false,
    };

    setFormData(prev => ({
      ...prev,
      violations: [...prev.violations, violation],
    }));

    setNewViolation({
      studentId: '',
      studentName: '',
      type: '',
      points: 0,
      remark: '',
      photos: [],
    });
  };

  const removeViolation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      violations: prev.violations.filter((_, i) => i !== index),
    }));
  };

  const toggleStudentAttendance = (student: Bed) => {
    if (!student.studentId) return;
    const isPresent = formData.presentStudents.includes(student.studentId);
    if (isPresent) {
      setFormData(prev => ({
        ...prev,
        presentStudents: prev.presentStudents.filter(id => id !== student.studentId),
        absentStudents: [...prev.absentStudents, student.studentId!],
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        absentStudents: prev.absentStudents.filter(id => id !== student.studentId),
        presentStudents: [...prev.presentStudents, student.studentId!],
      }));
    }
  };

  const handleSubmit = () => {
    if (!formData.building || !formData.roomNumber) {
      alert('请选择楼栋和房间');
      return;
    }
    if (formData.presentStudents.length === 0 && formData.absentStudents.length === 0) {
      alert('请勾选学生出勤情况');
      return;
    }
    if (!currentUser) return;

    const newInspection: Omit<InspectionRecord, 'id'> = {
      counselorId: currentUser.id,
      counselorName: currentUser.name,
      building: formData.building,
      roomNumber: formData.roomNumber,
      checkTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      presentStudents: formData.presentStudents,
      absentStudents: formData.absentStudents,
      violations: formData.violations.map(v => ({ ...v, id: generateId() })),
    };

    addInspection(newInspection);
    setFormData({
      building: '',
      roomNumber: '',
      presentStudents: [],
      absentStudents: [],
      violations: [],
    });
    setShowFormModal(false);
    alert('查寝记录已提交');
  };

  const handleExportViolations = () => {
    const csvContent = [
      ['学生姓名', '学生ID', '违规类型', '扣分', '备注', '是否整改', '整改日期'].join(','),
      ...violationStats.flatMap(stat =>
        stat.violations.map(v => [
          stat.studentName,
          stat.studentId,
          v.type,
          v.points,
          v.remark || '',
          v.isRectified ? '是' : '否',
          v.rectifyDate || '',
        ].join(','))
      ),
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `违规记录_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleRectify = (violation: Violation) => {
    const inspection = inspections.find(ins =>
      ins.violations.some(v => v.id === violation.id)
    );
    if (!inspection) return;

    const updatedViolations = inspection.violations.map(v =>
      v.id === violation.id
        ? { ...v, isRectified: true, rectifyDate: new Date().toISOString().split('T')[0], rectifyNote: '已整改' }
        : v
    );

    updateInspection(inspection.id, { violations: updatedViolations });
  };

  interface StudentStat {
    id: string;
    studentId: string;
    studentName: string;
    count: number;
    totalPoints: number;
    violations: Violation[];
  }

  const studentColumns: Column<StudentStat>[] = [
    {
      key: 'studentName',
      title: '学生姓名',
    },
    {
      key: 'count',
      title: '违规次数',
      align: 'center',
      sortable: true,
      render: (value) => (
        <span className={cn(
          'font-medium',
          (value as number) >= 3 ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'
        )}>
          {value as number} 次
        </span>
      ),
    },
    {
      key: 'totalPoints',
      title: '累计扣分',
      align: 'center',
      sortable: true,
      render: (value) => (
        <span className={cn(
          'font-medium',
          (value as number) >= 5 ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'
        )}>
          {value as number} 分
        </span>
      ),
    },
    {
      key: 'violations',
      title: '最近违规',
      render: (_, row: StudentStat) => (
        <div className="flex flex-wrap gap-1">
          {row.violations.slice(0, 3).map((v, i) => (
            <span key={i} className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-400">
              {v.type}
            </span>
          ))}
          {row.violations.length > 3 && (
            <span className="text-xs text-gray-500">+{row.violations.length - 3}</span>
          )}
        </div>
      ),
    },
    {
      key: 'action',
      title: '状态',
      align: 'center',
      render: (_, row: StudentStat) => {
        const hasPending = row.violations.some(v => !v.isRectified);
        return hasPending ? (
          <StatusBadge status="warning" text="待整改" />
        ) : (
          <StatusBadge status="success" text="已整改" />
        );
      },
    },
  ];

  const violationColumns = [
    {
      key: 'studentName',
      title: '学生姓名',
    },
    {
      key: 'type',
      title: '违规类型',
      render: (value: string) => (
        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {value}
        </span>
      ),
    },
    {
      key: 'points',
      title: '扣分',
      align: 'center' as const,
      render: (value: number) => <span className="font-medium text-red-600 dark:text-red-400">-{value}</span>,
    },
    {
      key: 'remark',
      title: '备注',
    },
    {
      key: 'isRectified',
      title: '整改状态',
      align: 'center' as const,
      render: (value: boolean | undefined, row: Violation) => (
        value ? (
          <StatusBadge status="success" text="已整改" />
        ) : (
          <button
            onClick={() => handleRectify(row)}
            className="rounded-lg bg-primary-500 px-3 py-1 text-xs font-medium text-white hover:bg-primary-600"
          >
            标记整改
          </button>
        )
      ),
    },
  ];

  const allViolations = useMemo(() => {
    return inspections.flatMap(ins => ins.violations);
  }, [inspections]);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">查寝管理</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            管理查寝记录、违规登记和整改通知
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowQRModal(true)}
            className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 font-medium text-white hover:bg-primary-600"
          >
            <QrCode className="h-5 w-5" />
            扫码查寝
          </button>
          <button
            onClick={() => setShowFormModal(true)}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <Plus className="h-5 w-5" />
            新增查寝
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                查寝日历
              </Card.Title>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                  className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="min-w-32 text-center font-medium">
                  {currentMonth.getFullYear()}年{currentMonth.getMonth() + 1}月
                </span>
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                  className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </Card.Header>
            <Card.Content>
              <div className="grid grid-cols-7 gap-1">
                {weekDays.map(day => (
                  <div key={day} className="py-2 text-center text-sm font-medium text-gray-500 dark:text-gray-400">
                    {day}
                  </div>
                ))}
                {calendarDays.map((cell, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedDate(cell.date)}
                    className={cn(
                      'relative flex flex-col items-center gap-1 rounded-lg p-2 transition-colors',
                      cell.isCurrentMonth
                        ? 'text-gray-900 dark:text-gray-100'
                        : 'text-gray-400 dark:text-gray-600',
                      selectedDate === cell.date
                        ? 'bg-primary-500 text-white dark:bg-primary-600'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    )}
                  >
                    <span className="text-sm">{cell.day}</span>
                    {cell.inspections.length > 0 && (
                      <div className="flex gap-0.5">
                        {Array.from({ length: Math.min(cell.inspections.length, 3) }).map((_, i) => (
                          <span
                            key={i}
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              selectedDate === cell.date ? 'bg-white' : 'bg-primary-500'
                            )}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {selectedDate && (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">
                    {selectedDate} 查寝记录
                  </h4>
                  {inspections.filter(ins => ins.checkTime.startsWith(selectedDate)).length === 0 ? (
                    <p className="text-center py-8 text-gray-500 dark:text-gray-400">
                      当日暂无查寝记录
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {inspections
                        .filter(ins => ins.checkTime.startsWith(selectedDate))
                        .map(ins => (
                          <div key={ins.id} className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-gray-500" />
                                <span className="font-medium">{ins.building} {ins.roomNumber}</span>
                              </div>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                {ins.checkTime.split(' ')[1]}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                <CheckCircle2 className="h-4 w-4" />
                                出勤 {ins.presentStudents.length}
                              </span>
                              <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                                <XCircle className="h-4 w-4" />
                                缺勤 {ins.absentStudents.length}
                              </span>
                              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400">
                                <AlertTriangle className="h-4 w-4" />
                                违规 {ins.violations.length}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </Card.Content>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                整改通知
              </Card.Title>
            </Card.Header>
            <Card.Content>
              {pendingRectifications.length === 0 ? (
                <p className="text-center py-8 text-gray-500 dark:text-gray-400">
                  暂无待整改通知
                </p>
              ) : (
                <div className="space-y-3">
                  {pendingRectifications.slice(0, 5).map(stat => (
                    <div key={stat.studentId} className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800/50 dark:bg-red-900/20">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {stat.studentName}
                        </span>
                        <span className="text-sm font-medium text-red-600 dark:text-red-400">
                          {stat.totalPoints} 分
                        </span>
                      </div>
                      <p className="text-sm text-red-700 dark:text-red-300 mb-2">
                        累计违规 {stat.count} 次，扣 {stat.totalPoints} 分，请及时整改
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {stat.violations.slice(0, 2).map((v, i) => (
                          <span key={i} className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-400">
                            {v.type}
                          </span>
                        ))}
                        {stat.violations.length > 2 && (
                          <span className="text-xs text-red-600">+{stat.violations.length - 2} 项</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Content>
          </Card>

          <Card>
            <Card.Header>
              <Card.Title className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                今日查寝
              </Card.Title>
            </Card.Header>
            <Card.Content>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">已查寝</span>
                  <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                    {inspections.filter(ins => ins.checkTime.startsWith(new Date().toISOString().split('T')[0])).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">待查寝</span>
                  <span className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {dormitories.length - inspections.filter(ins => ins.checkTime.startsWith(new Date().toISOString().split('T')[0])).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">今日违规</span>
                  <span className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {inspections
                      .filter(ins => ins.checkTime.startsWith(new Date().toISOString().split('T')[0]))
                      .reduce((acc, ins) => acc + ins.violations.length, 0)}
                  </span>
                </div>
              </div>
            </Card.Content>
          </Card>
        </div>
      </div>

      <Card>
        <Card.Header>
          <Card.Title className="flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            学生违规统计
          </Card.Title>
          <button
            onClick={handleExportViolations}
            className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <Download className="h-4 w-4" />
            导出记录
          </button>
        </Card.Header>
        <Card.Content>
          <DataTable
            columns={studentColumns}
            data={violationStats}
            searchable
            searchKeys={['studentName', 'studentId']}
            pagination
            pageSize={10}
            emptyText="暂无违规记录"
          />
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            所有违规记录
          </Card.Title>
        </Card.Header>
        <Card.Content>
          <DataTable
            columns={violationColumns}
            data={allViolations}
            searchable
            searchKeys={['studentName', 'type', 'remark']}
            pagination
            pageSize={10}
            emptyText="暂无违规记录"
          />
        </Card.Content>
      </Card>

      <Modal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        title="扫码查寝"
        size="md"
      >
        <div className="flex flex-col items-center py-4">
          <QRCodeDisplay
            value={`https://dorm.example.com/inspection?counselor=${currentUser?.id || ''}&date=${new Date().toISOString().split('T')[0]}`}
            size={256}
            title="学生扫码签到"
            description="请学生扫描二维码进行查寝签到"
          />
          <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
            二维码有效期为当前查寝时段，请在查寝结束前使用
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title="新增查寝记录"
        size="xl"
        footer={
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowFormModal(false)}
              className="rounded-xl border border-gray-200 px-6 py-2.5 font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              取消
            </button>
            <button
              onClick={handleSubmit}
              className="rounded-xl bg-primary-500 px-6 py-2.5 font-medium text-white hover:bg-primary-600"
            >
              提交记录
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Building2 className="inline h-4 w-4 mr-1" />
                楼栋
              </label>
              <select
                value={formData.building}
                onChange={(e) => setFormData(prev => ({ ...prev, building: e.target.value, roomNumber: '', presentStudents: [], absentStudents: [], violations: [] }))}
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
                onChange={(e) => setFormData(prev => ({ ...prev, roomNumber: e.target.value, presentStudents: [], absentStudents: [], violations: [] }))}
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

          {studentsInRoom.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                <UserCheck className="inline h-4 w-4 mr-1" />
                出勤学生（点击切换出勤状态）
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {studentsInRoom.map(student => {
                  const isPresent = formData.presentStudents.includes(student.studentId!);
                  const isAbsent = formData.absentStudents.includes(student.studentId!);
                  return (
                    <button
                      key={student.id}
                      onClick={() => toggleStudentAttendance(student)}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                        isPresent
                          ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                          : isAbsent
                            ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                            : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                      )}
                    >
                      <div className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full',
                        isPresent ? 'bg-green-500' : isAbsent ? 'bg-red-500' : 'bg-gray-200 dark:bg-gray-700'
                      )}>
                        {isPresent ? (
                          <CheckCircle2 className="h-5 w-5 text-white" />
                        ) : isAbsent ? (
                          <XCircle className="h-5 w-5 text-white" />
                        ) : (
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {student.studentName?.charAt(0)}
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-medium">{student.studentName}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {isPresent ? '出勤' : isAbsent ? '缺勤' : '未勾选'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              <AlertTriangle className="inline h-4 w-4 mr-1" />
              违规记录
            </label>

            {formData.violations.length > 0 && (
              <div className="mb-4 space-y-2">
                {formData.violations.map((v, index) => (
                  <div key={index} className="flex items-center justify-between rounded-xl bg-red-50 p-3 dark:bg-red-900/20">
                    <div>
                      <span className="font-medium text-gray-900 dark:text-gray-100">{v.studentName}</span>
                      <span className="mx-2 text-gray-500">-</span>
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-400">
                        {v.type}
                      </span>
                      <span className="ml-2 text-sm text-red-600 dark:text-red-400">-{v.points}分</span>
                    </div>
                    <button
                      onClick={() => removeViolation(index)}
                      className="rounded-lg p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-600">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">学生</label>
                  <select
                    value={newViolation.studentId}
                    onChange={(e) => {
                      const student = studentsInRoom.find(s => s.studentId === e.target.value);
                      setNewViolation(prev => ({
                        ...prev,
                        studentId: e.target.value,
                        studentName: student?.studentName || '',
                      }));
                    }}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                  >
                    <option value="">请选择学生</option>
                    {studentsInRoom.map(s => (
                      <option key={s.id} value={s.studentId}>{s.studentName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">违规类型</label>
                  <select
                    value={newViolation.type}
                    onChange={(e) => {
                      const type = violationTypeOptions.find(t => t.value === e.target.value);
                      setNewViolation(prev => ({
                        ...prev,
                        type: e.target.value,
                        points: type?.points || 0,
                      }));
                    }}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                  >
                    <option value="">请选择违规类型</option>
                    {violationTypeOptions.map(t => (
                      <option key={t.value} value={t.value}>{t.label} (-{t.points}分)</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">备注</label>
                <input
                  type="text"
                  value={newViolation.remark}
                  onChange={(e) => setNewViolation(prev => ({ ...prev, remark: e.target.value }))}
                  placeholder="违规描述（选填）"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <Camera className="inline h-4 w-4 mr-1" />
                  证据照片
                </label>
                <div className="flex flex-wrap gap-3">
                  {newViolation.photos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={photo}
                        alt={`照片 ${index + 1}`}
                        className="h-20 w-20 rounded-lg object-cover"
                      />
                      <button
                        onClick={() => removeViolationPhoto(index)}
                        className="absolute -top-2 -right-2 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={handleAddPhoto}
                    className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 text-gray-500 hover:border-primary-500 hover:text-primary-500 dark:border-gray-600 dark:text-gray-400"
                  >
                    <Upload className="h-5 w-5" />
                    <span className="text-xs">添加</span>
                  </button>
                </div>
              </div>
              <button
                onClick={handleAddViolation}
                className="w-full rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <Plus className="inline h-4 w-4 mr-1" />
                添加违规记录
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
