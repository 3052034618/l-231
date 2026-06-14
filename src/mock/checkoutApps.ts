import type { CheckoutApplication, InspectionItem } from '@/types';

const reasons = [
  '毕业离校',
  '转学至其他学校',
  '申请走读，回家居住',
  '身体原因，需要家人照顾',
  '参军入伍',
];

const students = [
  { id: 'stu001', name: '李明', college: '计算机学院', grade: '2020级' },
  { id: 'stu002', name: '王芳', college: '经济管理学院', grade: '2021级' },
  { id: 'stu003', name: '张伟', college: '外国语学院', grade: '2022级' },
  { id: 'stu004', name: '刘洋', college: '机械工程学院', grade: '2020级' },
  { id: 'stu005', name: '陈静', college: '艺术设计学院', grade: '2023级' },
];

const buildings = ['梅园', '兰园', '竹园', '菊园', '松园'];
const statuses: CheckoutApplication['status'][] = ['pending', 'inspecting', 'approved', 'completed', 'approved'];

const inspectionItemTemplates = [
  { name: '墙面', compensation: 100 },
  { name: '地面', compensation: 80 },
  { name: '门窗', compensation: 150 },
  { name: '床架', compensation: 200 },
  { name: '桌椅', compensation: 100 },
  { name: '衣柜', compensation: 150 },
  { name: '灯具', compensation: 50 },
  { name: '电器', compensation: 300 },
];

const generateInspectionItems = (hasDamages: boolean): InspectionItem[] => {
  return inspectionItemTemplates.map((item, index) => {
    const isDamaged = hasDamages && Math.random() > 0.7;
    return {
      name: item.name,
      isDamaged,
      compensation: isDamaged ? item.compensation : 0,
      remark: isDamaged ? `发现${item.name}有损坏` : '完好无损',
    };
  });
};

const generateCheckoutApp = (index: number): CheckoutApplication => {
  const student = students[index];
  const building = buildings[index];
  const roomNumber = `${index + 1}${String(Math.floor(Math.random() * 10) + 1).padStart(2, '0')}`;
  const status = statuses[index];
  const reason = reasons[index];
  
  const applyDate = new Date(`2026-0${index + 1}-${10 + index * 3}T14:30:00Z`);
  
  const hasDamages = Math.random() > 0.7;
  const inspectionItems = generateInspectionItems(hasDamages);
  const compensationAmount = inspectionItems.reduce((sum, item) => sum + item.compensation, 0);
  const refundAmount = 500 - compensationAmount;

  return {
    id: `CO${String(index + 1).padStart(4, '0')}`,
    studentId: student.id,
    studentName: student.name,
    building,
    roomNumber,
    applyDate: applyDate.toISOString(),
    status,
    inspectionItems,
    compensationAmount,
    refundAmount,
    refundMethod: '原路退还',
  };
};

export const checkoutApps: CheckoutApplication[] = Array.from({ length: 5 }, (_, i) => generateCheckoutApp(i));

export default checkoutApps;
