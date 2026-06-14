import * as XLSX from 'xlsx';
import type { Dormitory, RepairOrder, InspectionRecord, UtilityBill } from '@/types';
import { formatUtils } from '@/utils/formatUtils';

interface ExportFilters {
  building?: string;
  grade?: string;
  startDate?: string;
  endDate?: string;
}

interface MonthlyReportData {
  buildingStats: Array<{
    buildingName: string;
    totalRooms: number;
    occupiedRooms: number;
    occupancyRate: number;
    repairCount: number;
    repairCompleted: number;
    repairCompletionRate: number;
    violationCount: number;
    utilityCollectionRate: number;
    overdueCount: number;
  }>;
  summary: {
    totalBuildings: number;
    totalRooms: number;
    totalOccupied: number;
    overallOccupancyRate: number;
    totalRepairs: number;
    totalRepairCompleted: number;
    overallRepairRate: number;
    totalViolations: number;
    totalUtilityBills: number;
    totalPaidBills: number;
    overallCollectionRate: number;
  };
}

export function exportToExcel<T extends Record<string, unknown>>(
  data: T[],
  filename: string,
  sheetName = 'Sheet1'
): void {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

export function generateMonthlyReportData(
  dormitories: Dormitory[],
  repairOrders: RepairOrder[],
  inspections: InspectionRecord[],
  utilityBills: UtilityBill[]
): MonthlyReportData {
  const buildingMap = new Map<string, {
    totalRooms: number;
    occupiedRooms: number;
    repairCount: number;
    repairCompleted: number;
    violationCount: number;
    totalBills: number;
    paidBills: number;
    overdueCount: number;
  }>();

  dormitories.forEach((dorm) => {
    const building = dorm.buildingName;
    if (!buildingMap.has(building)) {
      buildingMap.set(building, {
        totalRooms: 0,
        occupiedRooms: 0,
        repairCount: 0,
        repairCompleted: 0,
        violationCount: 0,
        totalBills: 0,
        paidBills: 0,
        overdueCount: 0,
      });
    }
    const stats = buildingMap.get(building)!;
    stats.totalRooms++;
    if (dorm.occupiedBeds > 0) stats.occupiedRooms++;
  });

  repairOrders.forEach((order) => {
    const building = order.building;
    if (!buildingMap.has(building)) {
      buildingMap.set(building, {
        totalRooms: 0,
        occupiedRooms: 0,
        repairCount: 0,
        repairCompleted: 0,
        violationCount: 0,
        totalBills: 0,
        paidBills: 0,
        overdueCount: 0,
      });
    }
    const stats = buildingMap.get(building)!;
    stats.repairCount++;
    if (order.status === 'completed') stats.repairCompleted++;
  });

  inspections.forEach((inspection) => {
    const building = inspection.building;
    if (!buildingMap.has(building)) {
      buildingMap.set(building, {
        totalRooms: 0,
        occupiedRooms: 0,
        repairCount: 0,
        repairCompleted: 0,
        violationCount: 0,
        totalBills: 0,
        paidBills: 0,
        overdueCount: 0,
      });
    }
    const stats = buildingMap.get(building)!;
    stats.violationCount += inspection.violations.length;
  });

  utilityBills.forEach((bill) => {
    const building = bill.building;
    if (!buildingMap.has(building)) {
      buildingMap.set(building, {
        totalRooms: 0,
        occupiedRooms: 0,
        repairCount: 0,
        repairCompleted: 0,
        violationCount: 0,
        totalBills: 0,
        paidBills: 0,
        overdueCount: 0,
      });
    }
    const stats = buildingMap.get(building)!;
    stats.totalBills++;
    if (bill.status === 'paid') stats.paidBills++;
    if (bill.status === 'overdue') stats.overdueCount++;
  });

  const buildingStats = Array.from(buildingMap.entries()).map(([buildingName, stats]) => ({
    buildingName,
    totalRooms: stats.totalRooms,
    occupiedRooms: stats.occupiedRooms,
    occupancyRate: stats.totalRooms > 0 ? stats.occupiedRooms / stats.totalRooms : 0,
    repairCount: stats.repairCount,
    repairCompleted: stats.repairCompleted,
    repairCompletionRate: stats.repairCount > 0 ? stats.repairCompleted / stats.repairCount : 0,
    violationCount: stats.violationCount,
    utilityCollectionRate: stats.totalBills > 0 ? stats.paidBills / stats.totalBills : 0,
    overdueCount: stats.overdueCount,
  }));

  const summary = buildingStats.reduce(
    (acc, stat) => ({
      totalBuildings: acc.totalBuildings + 1,
      totalRooms: acc.totalRooms + stat.totalRooms,
      totalOccupied: acc.totalOccupied + stat.occupiedRooms,
      totalRepairs: acc.totalRepairs + stat.repairCount,
      totalRepairCompleted: acc.totalRepairCompleted + stat.repairCompleted,
      totalViolations: acc.totalViolations + stat.violationCount,
      totalUtilityBills: acc.totalUtilityBills + stat.totalRooms,
      totalPaidBills: acc.totalPaidBills + (stat.totalRooms - stat.overdueCount),
      overallOccupancyRate: 0,
      overallRepairRate: 0,
      overallCollectionRate: 0,
    }),
    {
      totalBuildings: 0,
      totalRooms: 0,
      totalOccupied: 0,
      overallOccupancyRate: 0,
      totalRepairs: 0,
      totalRepairCompleted: 0,
      overallRepairRate: 0,
      totalViolations: 0,
      totalUtilityBills: 0,
      totalPaidBills: 0,
      overallCollectionRate: 0,
    }
  );

  summary.overallOccupancyRate = summary.totalRooms > 0 ? summary.totalOccupied / summary.totalRooms : 0;
  summary.overallRepairRate = summary.totalRepairs > 0 ? summary.totalRepairCompleted / summary.totalRepairs : 0;
  summary.overallCollectionRate = summary.totalUtilityBills > 0 ? summary.totalPaidBills / summary.totalUtilityBills : 0;

  return { buildingStats, summary };
}

export function exportMonthlyReport(
  dataOrMonth?: MonthlyReportData | string,
  filters: ExportFilters = {}
): void {
  if (typeof dataOrMonth === 'string' || dataOrMonth === undefined) {
    const targetMonth = (dataOrMonth as string) || new Date().toISOString().slice(0, 7);
    exportLegacyMonthlyReport(targetMonth);
    return;
  }

  const data = dataOrMonth;
  const wb = XLSX.utils.book_new();

  const summaryData = [
    ['指标', '数值'],
    ['楼栋总数', data.summary.totalBuildings],
    ['房间总数', data.summary.totalRooms],
    ['已入住房间数', data.summary.totalOccupied],
    ['整体入住率', formatUtils.formatPercent(data.summary.overallOccupancyRate)],
    ['报修总数', data.summary.totalRepairs],
    ['已完成报修数', data.summary.totalRepairCompleted],
    ['报修完成率', formatUtils.formatPercent(data.summary.overallRepairRate)],
    ['违规总数', data.summary.totalViolations],
    ['账单总数', data.summary.totalUtilityBills],
    ['已缴账单数', data.summary.totalPaidBills],
    ['收缴率', formatUtils.formatPercent(data.summary.overallCollectionRate)],
  ];

  const filterInfo = [
    ['筛选条件'],
    ['楼栋', filters.building || '全部'],
    ['年级', filters.grade || '全部'],
    ['开始日期', filters.startDate || '-'],
    ['结束日期', filters.endDate || '-'],
    ['导出时间', new Date().toLocaleString('zh-CN')],
  ];

  const buildingData = [
    [
      '楼栋',
      '房间总数',
      '已入住',
      '入住率',
      '报修数',
      '已完成',
      '完成率',
      '违规数',
      '收缴率',
      '欠费户数',
    ],
    ...data.buildingStats.map((stat) => [
      stat.buildingName,
      stat.totalRooms,
      stat.occupiedRooms,
      formatUtils.formatPercent(stat.occupancyRate),
      stat.repairCount,
      stat.repairCompleted,
      formatUtils.formatPercent(stat.repairCompletionRate),
      stat.violationCount,
      formatUtils.formatPercent(stat.utilityCollectionRate),
      stat.overdueCount,
    ]),
  ];

  const ws1 = XLSX.utils.aoa_to_sheet([...filterInfo, [], ...summaryData]);
  XLSX.utils.book_append_sheet(wb, ws1, '汇总');

  const ws2 = XLSX.utils.aoa_to_sheet(buildingData);
  XLSX.utils.book_append_sheet(wb, ws2, '楼栋明细');

  XLSX.writeFile(wb, `月度报告_${new Date().toISOString().split('T')[0]}.xlsx`);
}

function exportLegacyMonthlyReport(month: string): void {
  const targetMonth = month;
  const now = new Date().toISOString().slice(0, 7);

  const placeholderData = [
    ['说明'],
    ['此为兼容旧接口的导出功能'],
    ['建议使用 Dashboard 页面的导出功能获取完整数据'],
    [],
    ['月份', targetMonth],
    ['导出时间', new Date().toLocaleString('zh-CN')],
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(placeholderData);
  XLSX.utils.book_append_sheet(wb, ws, '说明');
  XLSX.writeFile(wb, `月度报告_${now}.xlsx`);
}

export function exportRepairOrders(
  ordersOrStatus?: RepairOrder[] | RepairOrder['status'],
  filters: ExportFilters = {}
): void {
  if (Array.isArray(ordersOrStatus)) {
    exportRepairOrdersWithData(ordersOrStatus, filters);
    return;
  }

  exportLegacyRepairOrders(ordersOrStatus);
}

function exportRepairOrdersWithData(
  orders: RepairOrder[],
  filters: ExportFilters
): void {
  const wb = XLSX.utils.book_new();

  const statusMap: Record<string, string> = {
    pending: '待处理',
    assigned: '已派单',
    accepted: '处理中',
    completed: '已完成',
    escalated: '已升级',
  };

  const urgencyMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急',
  };

  const data = [
    [
      '工单号',
      '学生姓名',
      '学号',
      '楼栋',
      '房间号',
      '故障类型',
      '描述',
      '紧急程度',
      '状态',
      '报修时间',
      '受理时间',
      '完成时间',
      '处理人',
      '评分',
    ],
    ...orders.map((order) => [
      order.id,
      order.studentName,
      order.studentId,
      order.building,
      order.roomNumber,
      order.faultType,
      order.description,
      urgencyMap[order.urgency] || order.urgency,
      statusMap[order.status] || order.status,
      order.createTime,
      order.acceptTime || '-',
      order.completeTime || '-',
      order.assignedWorker || '-',
      order.rating || '-',
    ]),
  ];

  const filterInfo = [
    ['筛选条件'],
    ['楼栋', filters.building || '全部'],
    ['年级', filters.grade || '全部'],
    ['开始日期', filters.startDate || '-'],
    ['结束日期', filters.endDate || '-'],
    ['导出时间', new Date().toLocaleString('zh-CN')],
    ['数据总数', orders.length],
  ];

  const ws1 = XLSX.utils.aoa_to_sheet(filterInfo);
  XLSX.utils.book_append_sheet(wb, ws1, '筛选条件');

  const ws2 = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws2, '工单明细');

  XLSX.writeFile(wb, `工单明细_${new Date().toISOString().split('T')[0]}.xlsx`);
}

function exportLegacyRepairOrders(status?: RepairOrder['status']): void {
  const now = new Date().toISOString().slice(0, 10);

  const placeholderData = [
    ['说明'],
    ['此为兼容旧接口的导出功能'],
    ['建议使用 Dashboard 页面的导出功能获取完整数据'],
    [],
    ['状态筛选', status || '全部'],
    ['导出时间', new Date().toLocaleString('zh-CN')],
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(placeholderData);
  XLSX.utils.book_append_sheet(wb, ws, '说明');
  XLSX.writeFile(wb, `报修工单明细_${now}.xlsx`);
}

const exportService = {
  exportToExcel,
  exportMonthlyReport,
  exportRepairOrders,
  generateMonthlyReportData,
};

export default exportService;
