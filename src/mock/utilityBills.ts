import type { UtilityBill } from '@/types';

const buildings = ['梅园', '兰园', '竹园', '菊园', '松园', '桃园'];
const months = ['2026-03', '2026-04', '2026-05'];

const generateBill = (index: number, buildingIndex: number, monthIndex: number): UtilityBill => {
  const building = buildings[buildingIndex];
  const roomNumber = `${Math.floor(index / 6) + 1}${String((index % 10) + 1).padStart(2, '0')}`;
  const month = months[monthIndex];
  
  const waterUsage = Math.round((3 + Math.random() * 7) * 10) / 10;
  const electricityUsage = Math.round((50 + Math.random() * 150) * 10) / 10;
  const waterCost = Math.round(waterUsage * 4.5 * 100) / 100;
  const electricityCost = Math.round(electricityUsage * 0.58 * 100) / 100;
  const totalCost = Math.round((waterCost + electricityCost) * 100) / 100;
  
  const statusWeights = [0.2, 0.6, 0.15];
  let random = Math.random();
  let status: UtilityBill['status'] = 'pending';
  let cumulative = 0;
  for (let i = 0; i < statusWeights.length; i++) {
    cumulative += statusWeights[i];
    if (random <= cumulative) {
      status = (['pending', 'paid', 'overdue'] as UtilityBill['status'][])[i];
      break;
    }
  }

  const dueDate = new Date(`${month}-25T23:59:59Z`);
  const createdAt = new Date(`${month}-01T08:00:00Z`);
  
  let paidDate: string | undefined;
  
  if (status === 'paid') {
    paidDate = new Date(createdAt.getTime() + (10 + Math.random() * 15) * 24 * 60 * 60 * 1000).toISOString();
  }

  return {
    id: `BILL${String(index + 1).padStart(4, '0')}-${monthIndex + 1}`,
    building,
    roomNumber,
    month,
    electricityUsage,
    waterUsage,
    electricityCost,
    waterCost,
    totalCost,
    status,
    dueDate: dueDate.toISOString(),
    paidDate,
  };
};

export const utilityBills: UtilityBill[] = [];
for (let m = 0; m < months.length; m++) {
  for (let i = 0; i < 12; i++) {
    utilityBills.push(generateBill(i, i % buildings.length, m));
  }
}

export default utilityBills;
