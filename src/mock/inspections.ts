import type { InspectionRecord, Violation } from '@/types';

const inspectorNames = [
  { id: '2', name: '李芳' },
  { id: '3', name: '王建国' },
  { id: 'ins003', name: '张老师' },
  { id: 'ins004', name: '刘老师' },
];

const violationTypes = [
  { type: '使用大功率电器', points: 5 },
  { type: '夜不归宿', points: 10 },
  { type: '私拉电线', points: 5 },
  { type: '饲养宠物', points: 3 },
  { type: '大声喧哗扰民', points: 3 },
  { type: '卫生不达标', points: 2 },
];

const buildings = ['梅园', '兰园', '竹园', '菊园', '松园', '桃园'];

const studentNames = ['张明', '陈晓华', '刘志强', '王美玲', '赵文博', '李思雨', '周天翔', '吴佳怡', '郑浩然', '孙梦瑶'];

const generateInspection = (index: number): InspectionRecord => {
  const building = buildings[index % buildings.length];
  const roomNumber = `${Math.floor(Math.random() * 6) + 1}${String(Math.floor(Math.random() * 10) + 1).padStart(2, '0')}`;
  const inspector = inspectorNames[index % inspectorNames.length];
  const month = (index % 6) + 1;
  const day = Math.min((index % 28) + 1, 28);
  const checkTime = new Date(`2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T20:00:00Z`);
  
  const hasViolations = Math.random() > 0.4;
  const violationCount = hasViolations ? Math.floor(Math.random() * 2) + 1 : 0;
  
  const violations: Violation[] = [];
  for (let i = 0; i < violationCount; i++) {
    const v = violationTypes[(index + i) % violationTypes.length];
    const studentName = studentNames[(index + i) % studentNames.length];
    violations.push({
      id: `VIO${String(index + 1).padStart(4, '0')}-${i}`,
      studentId: `STU${String(2024000 + (index + i) % 1000).padStart(7, '0')}`,
      studentName,
      type: v.type,
      points: v.points,
      remark: '查寝时发现违规行为',
      isRectified: Math.random() > 0.5,
    });
  }

  const presentCount = 2 + Math.floor(Math.random() * 3);
  const presentStudents = studentNames.slice(index, index + presentCount);
  const absentStudents = Math.random() > 0.5 ? [studentNames[(index + presentCount) % studentNames.length]] : [];

  return {
    id: `INSP${String(index + 1).padStart(4, '0')}`,
    counselorId: inspector.id,
    counselorName: inspector.name,
    building,
    roomNumber,
    checkTime: checkTime.toISOString(),
    presentStudents,
    absentStudents,
    violations,
  };
};

export const inspections: InspectionRecord[] = Array.from({ length: 10 }, (_, i) => generateInspection(i));

export default inspections;
