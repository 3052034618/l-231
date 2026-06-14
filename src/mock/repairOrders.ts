import type { RepairOrder } from '@/types';

const categories: RepairOrder['faultType'][] = ['electric', 'plumbing', 'furniture', 'appliance', 'other'];
const urgencies: RepairOrder['urgency'][] = ['low', 'medium', 'high', 'urgent'];
const statuses: RepairOrder['status'][] = ['pending', 'assigned', 'accepted', 'completed', 'escalated'];

const repairTitles = [
  { category: 'electric' as const, title: '空调无法启动', desc: '打开空调后无反应，遥控器更换电池后仍无法使用' },
  { category: 'electric' as const, title: '插座没电', desc: '书桌旁的插座没有电，影响电脑使用' },
  { category: 'electric' as const, title: '灯管闪烁', desc: '卫生间灯管经常闪烁，有时完全不亮' },
  { category: 'plumbing' as const, title: '水龙头漏水', desc: '洗手池水龙头关闭后仍滴水不止' },
  { category: 'plumbing' as const, title: '马桶堵塞', desc: '马桶冲水不畅，严重影响使用' },
  { category: 'plumbing' as const, title: '下水道反味', desc: '卫生间下水道有异味返出' },
  { category: 'furniture' as const, title: '椅子螺丝松动', desc: '学习椅螺丝松动，摇晃严重' },
  { category: 'furniture' as const, title: '衣柜门损坏', desc: '衣柜门合页脱落，无法正常关闭' },
  { category: 'furniture' as const, title: '床架异响', desc: '上床下床时床架发出刺耳声音' },
  { category: 'appliance' as const, title: '洗衣机不脱水', desc: '洗衣机正常进水洗涤，但不执行脱水程序' },
  { category: 'appliance' as const, title: '热水器不加热', desc: '热水器通电但水温一直上不去' },
  { category: 'other' as const, title: '门锁损坏', desc: '房门锁芯损坏，钥匙无法插入' },
  { category: 'other' as const, title: '纱窗破损', desc: '阳台纱窗有破洞，蚊虫容易进入' },
  { category: 'other' as const, title: '窗帘轨道脱落', desc: '窗帘轨道从墙上脱落，无法拉合窗帘' },
  { category: 'electric' as const, title: '网络接口故障', desc: '墙上的网线接口接触不良，网络时断时续' },
];

const buildings = ['梅园', '兰园', '竹园', '菊园', '松园', '桃园'];
const reporters = [
  { id: '1', name: '张明', phone: '13800138001' },
  { id: '5', name: '陈晓华', phone: '13800138005' },
  { id: 'stu003', name: '刘志强', phone: '13800138006' },
  { id: 'stu004', name: '王美玲', phone: '13800138007' },
  { id: 'stu005', name: '赵文博', phone: '13800138008' },
];

const assignees = [
  { id: 'tech001', name: '李师傅' },
  { id: 'tech002', name: '张师傅' },
  { id: 'tech003', name: '王师傅' },
];

const generateDates = (status: RepairOrder['status']) => {
  const baseDate = new Date('2026-05-01');
  const createdAt = new Date(baseDate.getTime() + Math.random() * 30 * 24 * 60 * 60 * 1000);
  let acceptTime: Date | undefined;
  let completeTime: Date | undefined;
  let escalateTime: Date | undefined;

  if (status !== 'pending') {
    acceptTime = new Date(createdAt.getTime() + (1 + Math.random() * 24) * 60 * 60 * 1000);
  }
  if (status === 'completed') {
    completeTime = new Date((acceptTime || createdAt).getTime() + (1 + Math.random() * 72) * 60 * 60 * 1000);
  }
  if (status === 'escalated') {
    escalateTime = new Date(createdAt.getTime() + (2 + Math.random() * 4) * 60 * 60 * 1000);
  }

  return { createdAt, acceptTime, completeTime, escalateTime };
};

export const repairOrders: RepairOrder[] = repairTitles.map((item, index) => {
  const status = statuses[index % statuses.length];
  const urgency = urgencies[index % urgencies.length];
  const dates = generateDates(status);
  const reporter = reporters[index % reporters.length];
  const building = buildings[index % buildings.length];
  const roomNumber = `${Math.floor(Math.random() * 6) + 1}${String(Math.floor(Math.random() * 10) + 1).padStart(2, '0')}`;

  const order: RepairOrder = {
    id: `RO${String(index + 1).padStart(4, '0')}`,
    studentId: reporter.id,
    studentName: reporter.name,
    building,
    roomNumber,
    faultType: item.category,
    description: item.desc,
    photos: [],
    urgency,
    status,
    createTime: dates.createdAt.toISOString(),
    repairPhotos: [],
  };

  if (status !== 'pending') {
    const assignee = assignees[index % assignees.length];
    order.assignedWorker = assignee.name;
    order.workerId = assignee.id;
  }
  if (dates.acceptTime) {
    order.acceptTime = dates.acceptTime.toISOString();
  }
  if (dates.completeTime) {
    order.completeTime = dates.completeTime.toISOString();
    order.rating = 3 + Math.floor(Math.random() * 3);
    order.feedback = ['维修及时，服务很好', '问题已解决，满意', '师傅很专业，速度快'][index % 3];
    order.repairNote = '已完成维修，设备恢复正常使用';
  }
  if (dates.escalateTime) {
    order.isEscalated = true;
    order.escalateTime = dates.escalateTime.toISOString();
    order.escalateReason = '超过2小时未接单，已自动升级主管';
  }

  return order;
});

export default repairOrders;
