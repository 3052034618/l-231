import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Building2,
  Wrench,
  AlertTriangle,
  Zap,
  RefreshCw,
  Download,
  ChevronDown,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useDataStore } from '@/store/useDataStore';
import exportService from '@/services/exportService';
import { formatUtils } from '@/utils/formatUtils';
import { cn } from '@/lib/utils';

interface Filters {
  building: string;
  grade: string;
  startDate: string;
  endDate: string;
}

interface BuildingStats {
  buildingName: string;
  totalRooms: number;
  occupiedRooms: number;
  occupancyRate: number;
}

function useCountUp(target: number, duration: number = 1000, key?: string | number) {
  const [count, setCount] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (target === 0) {
      setCount(0);
      return;
    }

    startTimeRef.current = null;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * target));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [target, duration, key]);

  return count;
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  suffix,
  subTitle,
  subValue,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'orange' | 'purple';
  suffix?: string;
  subTitle?: string;
  subValue?: string;
}) {
  const displayValue = useCountUp(value, 1200, `${title}-${value}`);

  const colorClasses = {
    blue: {
      bg: 'from-blue-500/10 to-blue-600/5',
      border: 'border-blue-500/30',
      iconBg: 'bg-blue-500/20',
      iconColor: 'text-blue-400',
      glow: 'shadow-blue-500/20',
      text: 'text-blue-400',
    },
    green: {
      bg: 'from-green-500/10 to-green-600/5',
      border: 'border-green-500/30',
      iconBg: 'bg-green-500/20',
      iconColor: 'text-green-400',
      glow: 'shadow-green-500/20',
      text: 'text-green-400',
    },
    orange: {
      bg: 'from-orange-500/10 to-orange-600/5',
      border: 'border-orange-500/30',
      iconBg: 'bg-orange-500/20',
      iconColor: 'text-orange-400',
      glow: 'shadow-orange-500/20',
      text: 'text-orange-400',
    },
    purple: {
      bg: 'from-purple-500/10 to-purple-600/5',
      border: 'border-purple-500/30',
      iconBg: 'bg-purple-500/20',
      iconColor: 'text-purple-400',
      glow: 'shadow-purple-500/20',
      text: 'text-purple-400',
    },
  };

  const config = colorClasses[color];

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6',
        'transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl',
        config.bg,
        config.border,
        config.glow
      )}
    >
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400">{title}</p>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-white animate-count-up">
                {displayValue.toLocaleString()}
              </span>
              {suffix && (
                <span className="text-lg text-gray-400">{suffix}</span>
              )}
            </div>
            {subTitle && subValue && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-sm text-gray-500">{subTitle}</span>
                <span className={cn('text-sm font-medium', config.text)}>
                  {subValue}
                </span>
              </div>
            )}
          </div>
          <div
            className={cn(
              'flex h-14 w-14 items-center justify-center rounded-2xl',
              config.iconBg
            )}
          >
            <Icon className={cn('h-7 w-7', config.iconColor)} />
          </div>
        </div>
      </div>

      <div
        className={cn(
          'absolute -right-8 -bottom-8 h-32 w-32 rounded-full opacity-10',
          color === 'blue' && 'bg-blue-500',
          color === 'green' && 'bg-green-500',
          color === 'orange' && 'bg-orange-500',
          color === 'purple' && 'bg-purple-500'
        )}
      />
    </div>
  );
}

function ViolationRanking({ violations }: { violations: Array<{ buildingName: string; count: number }> }) {
  const maxCount = Math.max(...violations.map((v) => v.count), 1);

  return (
    <div className="rounded-2xl border border-dashboard-border bg-dashboard-card/50 p-6 backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">查寝违规排行</h3>
        <span className="text-xs text-gray-500">前5名楼栋</span>
      </div>
      <div className="space-y-4">
        {violations.map((item, index) => (
          <div key={item.buildingName} className="flex items-center gap-3">
            <span
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
                index === 0 && 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white',
                index === 1 && 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-800',
                index === 2 && 'bg-gradient-to-br from-orange-400 to-amber-600 text-white',
                index > 2 && 'bg-gray-700 text-gray-400'
              )}
            >
              {index + 1}
            </span>
            <div className="flex-1">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-300">
                  {item.buildingName}
                </span>
                <span className="text-sm font-semibold text-orange-400">
                  {item.count} 次
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-700/50">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-1000"
                  style={{ width: `${(item.count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { dormitories, repairOrders, inspections, utilityBills } = useDataStore();

  const [filters, setFilters] = useState<Filters>({
    building: '',
    grade: '',
    startDate: format(new Date(), 'yyyy-MM-01'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const buildings = useMemo(() => {
    const unique = new Set<string>(dormitories.map((d) => d.buildingName));
    return Array.from<string>(unique);
  }, [dormitories]);

  const grades = ['一年级', '二年级', '三年级', '四年级'];

  const filteredDormitories = useMemo(() => {
    return filters.building
      ? dormitories.filter((d) => d.buildingName === filters.building)
      : dormitories;
  }, [dormitories, filters.building]);

  const filteredRepairOrders = useMemo(() => {
    return filters.building
      ? repairOrders.filter((o) => o.building === filters.building)
      : repairOrders;
  }, [repairOrders, filters.building]);

  const buildingStats = useMemo((): BuildingStats[] => {
    const map = new Map<string, { total: number; occupied: number }>();

    filteredDormitories.forEach((dorm) => {
      const building = dorm.buildingName;
      if (!map.has(building)) {
        map.set(building, { total: 0, occupied: 0 });
      }
      const stats = map.get(building)!;
      stats.total++;
      if (dorm.occupiedBeds > 0) stats.occupied++;
    });

    return Array.from(map.entries()).map(([buildingName, stats]) => ({
      buildingName,
      totalRooms: stats.total,
      occupiedRooms: stats.occupied,
      occupancyRate: stats.total > 0 ? stats.occupied / stats.total : 0,
    }));
  }, [filteredDormitories]);

  const overallStats = useMemo(() => {
    const totalRooms = filteredDormitories.length;
    const occupiedRooms = filteredDormitories.filter(
      (d) => d.occupiedBeds > 0
    ).length;
    const occupancyRate = totalRooms > 0 ? occupiedRooms / totalRooms : 0;

    const today = format(new Date(), 'yyyy-MM-dd');
    const todayRepairs = filteredRepairOrders.filter((o) =>
      o.createTime.startsWith(today)
    );
    const todayCompleted = todayRepairs.filter((o) => o.status === 'completed');
    const todayCompletionRate =
      todayRepairs.length > 0 ? todayCompleted.length / todayRepairs.length : 0;

    const statusCounts = {
      pending: filteredRepairOrders.filter((o) => o.status === 'pending').length,
      processing:
        filteredRepairOrders.filter((o) => ['assigned', 'accepted'].includes(o.status))
          .length,
      completed: filteredRepairOrders.filter((o) => o.status === 'completed').length,
      escalated: filteredRepairOrders.filter((o) => o.status === 'escalated').length,
    };

    const violationMap = new Map<string, number>();
    inspections.forEach((inspection) => {
      const building = inspection.building;
      if (filters.building && building !== filters.building) return;
      if (!violationMap.has(building)) {
        violationMap.set(building, 0);
      }
      violationMap.set(building, violationMap.get(building)! + inspection.violations.length);
    });

    const topViolations = Array.from(violationMap.entries())
      .map(([buildingName, count]) => ({ buildingName, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    while (topViolations.length < 5) {
      topViolations.push({ buildingName: `空`, count: 0 });
    }

    const currentMonth = format(new Date(), 'yyyy-MM');
    const monthBills = utilityBills.filter(
      (b) => b.month === currentMonth && (!filters.building || b.building === filters.building)
    );
    const paidBills = monthBills.filter((b) => b.status === 'paid').length;
    const overdueBills = monthBills.filter((b) => b.status === 'overdue').length;
    const collectionRate =
      monthBills.length > 0 ? paidBills / monthBills.length : 0;

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return format(date, 'MM-dd');
    });

    const repairTrend = last7Days.map((day) => {
      const fullDate = `${format(new Date(), 'yyyy')}-${day}`;
      return filteredRepairOrders.filter((o) => o.createTime.startsWith(fullDate)).length;
    });

    return {
      totalRooms,
      occupiedRooms,
      occupancyRate,
      todayRepairCount: todayRepairs.length,
      todayCompletedCount: todayCompleted.length,
      todayCompletionRate,
      statusCounts,
      topViolations,
      collectionRate,
      overdueBills,
      last7Days,
      repairTrend,
    };
  }, [filteredDormitories, filteredRepairOrders, inspections, utilityBills, filters.building]);

  const barChartOption = useMemo(() => {
    void refreshKey;
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        formatter: (params: unknown) => {
          const paramArray = params as Array<{ name: string; value: number }>;
          const data = paramArray[0];
          const stat = buildingStats.find(
            (s) => s.buildingName === data.name
          );
          return `
            <div style="padding: 8px;">
              <div style="font-weight: bold; margin-bottom: 4px;">${data.name}</div>
              <div>总房间数: ${stat?.totalRooms || 0}</div>
              <div>已入住: ${stat?.occupiedRooms || 0}</div>
              <div>入住率: ${formatUtils.formatPercent(stat?.occupancyRate || 0)}</div>
            </div>
          `;
        },
        backgroundColor: 'rgba(30, 41, 59, 0.95)',
        borderColor: '#334155',
        textStyle: {
          color: '#fff',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: buildingStats.map((s) => s.buildingName),
        axisLine: {
          lineStyle: {
            color: '#475569',
          },
        },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 12,
        },
      },
      yAxis: {
        type: 'value',
        max: 100,
        axisLine: {
          show: false,
        },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 12,
          formatter: '{value}%',
        },
        splitLine: {
          lineStyle: {
            color: '#334155',
            type: 'dashed',
          },
        },
      },
      series: [
        {
          type: 'bar',
          data: buildingStats.map((s) => ({
            value: Math.round(s.occupancyRate * 100),
            itemStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: '#60a5fa' },
                  { offset: 1, color: '#3b82f6' },
                ],
              },
              borderRadius: [4, 4, 0, 0],
            },
          })),
          barWidth: '40%',
          label: {
            show: true,
            position: 'top',
            color: '#60a5fa',
            fontSize: 12,
            fontWeight: 'bold',
            formatter: '{c}%',
          },
          animationDuration: 1000,
          animationEasing: 'elasticOut',
        },
      ],
    };
  }, [buildingStats, refreshKey]);

  const pieChartOption = useMemo(() => {
    void refreshKey;
    const data = [
      { value: overallStats.statusCounts.pending, name: '待处理', color: '#f59e0b' },
      { value: overallStats.statusCounts.processing, name: '处理中', color: '#3b82f6' },
      { value: overallStats.statusCounts.completed, name: '已完成', color: '#10b981' },
      { value: overallStats.statusCounts.escalated, name: '已升级', color: '#ef4444' },
    ];

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)',
        backgroundColor: 'rgba(30, 41, 59, 0.95)',
        borderColor: '#334155',
        textStyle: {
          color: '#fff',
        },
      },
      legend: {
        orient: 'vertical',
        right: '5%',
        top: 'center',
        textStyle: {
          color: '#94a3b8',
          fontSize: 12,
        },
        itemGap: 12,
      },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#1e293b',
            borderWidth: 2,
          },
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
              color: '#fff',
            },
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          data: data.map((item) => ({
            value: item.value,
            name: item.name,
            itemStyle: {
              color: item.color,
            },
          })),
          animationType: 'scale',
          animationDuration: 1000,
          animationEasing: 'elasticOut',
        },
      ],
    };
  }, [overallStats.statusCounts, refreshKey]);

  const lineChartOption = useMemo(() => {
    void refreshKey;
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(30, 41, 59, 0.95)',
        borderColor: '#334155',
        textStyle: {
          color: '#fff',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: overallStats.last7Days,
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: '#475569',
          },
        },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        axisLine: {
          show: false,
        },
        axisLabel: {
          color: '#94a3b8',
          fontSize: 11,
        },
        splitLine: {
          lineStyle: {
            color: '#334155',
            type: 'dashed',
          },
        },
      },
      series: [
        {
          type: 'line',
          data: overallStats.repairTrend,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            width: 3,
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: '#8b5cf6' },
                { offset: 1, color: '#a855f7' },
              ],
            },
          },
          itemStyle: {
            color: '#a855f7',
            borderColor: '#1e293b',
            borderWidth: 2,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(168, 85, 247, 0.3)' },
                { offset: 1, color: 'rgba(168, 85, 247, 0)' },
              ],
            },
          },
          animationDuration: 1500,
          animationEasing: 'elasticOut',
        },
      ],
    };
  }, [overallStats.last7Days, overallStats.repairTrend, refreshKey]);

  const refreshData = useCallback(() => {
    setIsRefreshing(true);
    setRefreshKey((prev) => prev + 1);
    setLastUpdate(new Date());

    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  }, []);

  useEffect(() => {
    const interval = setInterval(refreshData, 5000);
    return () => clearInterval(interval);
  }, [refreshData]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.export-menu-container')) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleExportMonthlyReport = () => {
    const reportData = exportService.generateMonthlyReportData(
      filteredDormitories,
      filteredRepairOrders,
      inspections.filter((i) => !filters.building || i.building === filters.building),
      utilityBills.filter((b) => !filters.building || b.building === filters.building)
    );
    exportService.exportMonthlyReport(reportData, filters);
    setShowExportMenu(false);
  };

  const handleExportRepairOrders = () => {
    exportService.exportRepairOrders(filteredRepairOrders, filters);
    setShowExportMenu(false);
  };

  return (
    <div className="dashboard-bg min-h-screen p-6 text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-[1920px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
              宿舍管理数据大屏
            </h1>
            <p className="text-gray-400 mt-1 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              最后更新: {format(lastUpdate, 'yyyy-MM-dd HH:mm:ss', { locale: zhCN })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <select
                value={filters.building}
                onChange={(e) => setFilters({ ...filters, building: e.target.value })}
                className="appearance-none bg-dashboard-card border border-dashboard-border rounded-lg px-4 py-2.5 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              >
                <option value="">全部楼栋</option>
                {buildings.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={filters.grade}
                onChange={(e) => setFilters({ ...filters, grade: e.target.value })}
                className="appearance-none bg-dashboard-card border border-dashboard-border rounded-lg px-4 py-2.5 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              >
                <option value="">全部年级</option>
                {grades.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="flex items-center gap-2 bg-dashboard-card border border-dashboard-border rounded-lg px-3 py-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="bg-transparent text-sm text-white focus:outline-none w-32"
              />
              <span className="text-gray-500">至</span>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="bg-transparent text-sm text-white focus:outline-none w-32"
              />
            </div>

            <button
              onClick={refreshData}
              className={cn(
                'flex items-center gap-2 bg-dashboard-card border border-dashboard-border rounded-lg px-4 py-2.5 text-sm text-gray-300 hover:border-blue-500/50 hover:text-white transition-all',
                isRefreshing && 'animate-spin'
              )}
            >
              <RefreshCw className={cn('w-4 h-4', isRefreshing && 'animate-spin')} />
              刷新
            </button>

            <div className="relative export-menu-container">
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all"
              >
                <Download className="w-4 h-4" />
                导出数据
                <ChevronDown className={cn('w-4 h-4 transition-transform', showExportMenu && 'rotate-180')} />
              </button>

              {showExportMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-dashboard-card border border-dashboard-border rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in">
                  <button
                    onClick={handleExportMonthlyReport}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-blue-500/10 hover:text-white transition-all"
                  >
                    <TrendingUp className="w-4 h-4" />
                    导出月度报告
                  </button>
                  <div className="border-t border-dashboard-border" />
                  <button
                    onClick={handleExportRepairOrders}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-blue-500/10 hover:text-white transition-all"
                  >
                    <Wrench className="w-4 h-4" />
                    导出工单明细
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="入住率统计"
            value={Math.round(overallStats.occupancyRate * 100)}
            icon={Building2}
            color="blue"
            suffix="%"
            subTitle={`${overallStats.occupiedRooms}/${overallStats.totalRooms} 间已入住`}
            subValue="+2.3%"
          />

          <StatCard
            title="今日报修"
            value={overallStats.todayRepairCount}
            icon={Wrench}
            color="green"
            subTitle={`已完成 ${overallStats.todayCompletedCount} 件`}
            subValue={`完成率 ${formatUtils.formatPercent(overallStats.todayCompletionRate)}`}
          />

          <StatCard
            title="违规次数"
            value={overallStats.topViolations.reduce((sum, v) => sum + v.count, 0)}
            icon={AlertTriangle}
            color="orange"
            subTitle="本月累计"
            subValue="Top 5 见排行"
          />

          <StatCard
            title="水电收缴率"
            value={Math.round(overallStats.collectionRate * 100)}
            icon={Zap}
            color="purple"
            suffix="%"
            subTitle={`欠费 ${overallStats.overdueBills} 户`}
            subValue={`${formatUtils.formatPercent(overallStats.collectionRate)}`}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-dashboard-border bg-dashboard-card/50 p-6 backdrop-blur-sm h-full">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-400" />
                  各楼栋入住率
                </h3>
                <span className="flex items-center gap-1 text-xs text-green-400">
                  <ArrowUpRight className="w-3 h-3" />
                  实时
                </span>
              </div>
              <ReactECharts
                option={barChartOption}
                style={{ height: '320px' }}
                opts={{ renderer: 'canvas' }}
                key={`bar-${refreshKey}`}
              />
            </div>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-dashboard-border bg-dashboard-card/50 p-6 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  工单状态分布
                </h3>
                <span className="text-xs text-gray-500">累计</span>
              </div>
              <ReactECharts
                option={pieChartOption}
                style={{ height: '260px' }}
                opts={{ renderer: 'canvas' }}
                key={`pie-${refreshKey}`}
              />
            </div>

            <div className="rounded-2xl border border-dashboard-border bg-dashboard-card/50 p-6 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                  报修趋势
                </h3>
                <span className="text-xs text-gray-500">最近7天</span>
              </div>
              <ReactECharts
                option={lineChartOption}
                style={{ height: '260px' }}
                opts={{ renderer: 'canvas' }}
                key={`line-${refreshKey}`}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ViolationRanking violations={overallStats.topViolations} />

          <div className="rounded-2xl border border-dashboard-border bg-dashboard-card/50 p-6 backdrop-blur-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Wrench className="w-5 h-5 text-cyan-400" />
                近期工单
              </h3>
              <span className="text-xs text-gray-500">最近5条</span>
            </div>
            <div className="space-y-3">
              {filteredRepairOrders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center gap-4 p-3 rounded-xl bg-gray-800/30 hover:bg-gray-800/50 transition-colors"
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      order.urgency === 'urgent' && 'bg-red-500/20',
                      order.urgency === 'high' && 'bg-orange-500/20',
                      order.urgency === 'medium' && 'bg-yellow-500/20',
                      order.urgency === 'low' && 'bg-green-500/20'
                    )}
                  >
                    <Wrench
                      className={cn(
                        'w-5 h-5',
                        order.urgency === 'urgent' && 'text-red-400',
                        order.urgency === 'high' && 'text-orange-400',
                        order.urgency === 'medium' && 'text-yellow-400',
                        order.urgency === 'low' && 'text-green-400'
                      )}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-white truncate">
                        {order.faultType}
                      </p>
                      <span
                        className={cn(
                          'text-xs px-2 py-0.5 rounded-full',
                          order.status === 'pending' && 'bg-yellow-500/20 text-yellow-400',
                          order.status === 'completed' && 'bg-green-500/20 text-green-400',
                          order.status === 'escalated' && 'bg-red-500/20 text-red-400',
                          ['assigned', 'accepted'].includes(order.status) && 'bg-blue-500/20 text-blue-400'
                        )}
                      >
                        {order.status === 'pending' && '待处理'}
                        {order.status === 'completed' && '已完成'}
                        {order.status === 'escalated' && '已升级'}
                        {['assigned', 'accepted'].includes(order.status) && '处理中'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {order.building} {order.roomNumber} · {order.studentName}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-gray-500">
                      {order.createTime.split(' ')[1]}
                    </p>
                    <p className="text-xs text-gray-600">
                      {order.createTime.split(' ')[0]}
                    </p>
                  </div>
                </div>
              ))}
              {filteredRepairOrders.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  暂无工单数据
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
