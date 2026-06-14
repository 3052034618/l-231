import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Dormitory,
  RepairOrder,
  InspectionRecord,
  UtilityBill,
  CheckoutApplication,
  StudentPreference,
  AllocationResult,
  CheckinRecord,
  MatchedRoommate,
  Bed,
} from '@/types';
import {
  dormitories as mockDormitories,
  repairOrders as mockRepairOrders,
  inspections as mockInspections,
  utilityBills as mockUtilityBills,
  checkoutApps as mockCheckoutApps,
} from '@/mock';

const generateId = () => Math.random().toString(36).substring(2, 11);

const initialDormitories: Dormitory[] = mockDormitories;
const initialRepairOrders: RepairOrder[] = mockRepairOrders;
const initialInspections: InspectionRecord[] = mockInspections;
const initialUtilityBills: UtilityBill[] = mockUtilityBills;
const initialCheckoutApps: CheckoutApplication[] = mockCheckoutApps;

const initialStudentPreferences: StudentPreference[] = [];
const initialAllocationResults: AllocationResult[] = [];
const initialCheckinRecords: CheckinRecord[] = [];

const mockRoommates: MatchedRoommate[] = [
  {
    id: 'rm1',
    name: '李华',
    major: '计算机科学与技术',
    grade: '2024级',
    personality: ['开朗', '爱学习', '喜欢运动'],
    matchScore: 92,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lihua',
  },
  {
    id: 'rm2',
    name: '王芳',
    major: '软件工程',
    grade: '2024级',
    personality: ['安静', '爱学习', '文艺'],
    matchScore: 88,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangfang',
  },
  {
    id: 'rm3',
    name: '张伟',
    major: '信息安全',
    grade: '2024级',
    personality: ['开朗', '社交达人', '喜欢运动'],
    matchScore: 85,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangwei',
  },
];

interface DataState {
  dormitories: Dormitory[];
  repairOrders: RepairOrder[];
  inspections: InspectionRecord[];
  utilityBills: UtilityBill[];
  checkoutApps: CheckoutApplication[];
  studentPreferences: StudentPreference[];
  allocationResults: AllocationResult[];
  checkinRecords: CheckinRecord[];

  addDormitory: (dorm: Omit<Dormitory, 'id'>) => void;
  updateDormitory: (id: string, data: Partial<Dormitory>) => void;
  deleteDormitory: (id: string) => void;

  addRepairOrder: (order: Omit<RepairOrder, 'id'>) => void;
  updateRepairOrder: (id: string, data: Partial<RepairOrder>) => void;
  deleteRepairOrder: (id: string) => void;

  addInspection: (inspection: Omit<InspectionRecord, 'id'>) => void;
  updateInspection: (id: string, data: Partial<InspectionRecord>) => void;
  deleteInspection: (id: string) => void;

  addUtilityBill: (bill: Omit<UtilityBill, 'id'>) => void;
  updateUtilityBill: (id: string, data: Partial<UtilityBill>) => void;
  deleteUtilityBill: (id: string) => void;

  addCheckoutApp: (app: Omit<CheckoutApplication, 'id'>) => void;
  updateCheckoutApp: (id: string, data: Partial<CheckoutApplication>) => void;
  deleteCheckoutApp: (id: string) => void;

  addStudentPreference: (pref: StudentPreference) => void;
  updateStudentPreference: (studentId: string, data: Partial<StudentPreference>) => void;
  getStudentPreference: (studentId: string) => StudentPreference | undefined;

  createAllocation: (studentId: string, studentName: string, preference: StudentPreference) => AllocationResult;
  confirmAllocation: (allocationId: string) => void;
  cancelAllocation: (allocationId: string) => void;
  expireAllocation: (allocationId: string) => void;

  createCheckinRecord: (allocation: AllocationResult, major: string, grade: string) => CheckinRecord;
  completeCheckin: (checkinId: string) => void;
  updateCheckinStep: (checkinId: string, stepId: number) => void;

  updateBedStatus: (dormId: string, bedId: string, data: Partial<Bed>) => void;

  resetAll: () => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      dormitories: initialDormitories,
      repairOrders: initialRepairOrders,
      inspections: initialInspections,
      utilityBills: initialUtilityBills,
      checkoutApps: initialCheckoutApps,

      addDormitory: (dorm) =>
        set((state) => ({
          dormitories: [...state.dormitories, { ...dorm, id: generateId() }],
        })),

      updateDormitory: (id, data) =>
        set((state) => ({
          dormitories: state.dormitories.map((d) =>
            d.id === id ? { ...d, ...data } : d
          ),
        })),

      deleteDormitory: (id) =>
        set((state) => ({
          dormitories: state.dormitories.filter((d) => d.id !== id),
        })),

      addRepairOrder: (order) =>
        set((state) => ({
          repairOrders: [...state.repairOrders, { ...order, id: generateId() }],
        })),

      updateRepairOrder: (id, data) =>
        set((state) => ({
          repairOrders: state.repairOrders.map((o) =>
            o.id === id ? { ...o, ...data } : o
          ),
        })),

      deleteRepairOrder: (id) =>
        set((state) => ({
          repairOrders: state.repairOrders.filter((o) => o.id !== id),
        })),

      addInspection: (inspection) =>
        set((state) => ({
          inspections: [...state.inspections, { ...inspection, id: generateId() }],
        })),

      updateInspection: (id, data) =>
        set((state) => ({
          inspections: state.inspections.map((i) =>
            i.id === id ? { ...i, ...data } : i
          ),
        })),

      deleteInspection: (id) =>
        set((state) => ({
          inspections: state.inspections.filter((i) => i.id !== id),
        })),

      addUtilityBill: (bill) =>
        set((state) => ({
          utilityBills: [...state.utilityBills, { ...bill, id: generateId() }],
        })),

      updateUtilityBill: (id, data) =>
        set((state) => ({
          utilityBills: state.utilityBills.map((b) =>
            b.id === id ? { ...b, ...data } : b
          ),
        })),

      deleteUtilityBill: (id) =>
        set((state) => ({
          utilityBills: state.utilityBills.filter((b) => b.id !== id),
        })),

      addCheckoutApp: (app) =>
        set((state) => ({
          checkoutApps: [...state.checkoutApps, { ...app, id: generateId() }],
        })),

      updateCheckoutApp: (id, data) =>
        set((state) => ({
          checkoutApps: state.checkoutApps.map((c) =>
            c.id === id ? { ...c, ...data } : c
          ),
        })),

      deleteCheckoutApp: (id) =>
        set((state) => ({
          checkoutApps: state.checkoutApps.filter((c) => c.id !== id),
        })),

      studentPreferences: initialStudentPreferences,
      allocationResults: initialAllocationResults,
      checkinRecords: initialCheckinRecords,

      addStudentPreference: (pref) =>
        set((state) => {
          const existing = state.studentPreferences.find((p) => p.studentId === pref.studentId);
          if (existing) {
            return {
              studentPreferences: state.studentPreferences.map((p) =>
                p.studentId === pref.studentId ? pref : p
              ),
            };
          }
          return {
            studentPreferences: [...state.studentPreferences, pref],
          };
        }),

      updateStudentPreference: (studentId, data) =>
        set((state) => ({
          studentPreferences: state.studentPreferences.map((p) =>
            p.studentId === studentId ? { ...p, ...data } : p
          ),
        })),

      getStudentPreference: (studentId) => {
        return get().studentPreferences.find((p) => p.studentId === studentId);
      },

      createAllocation: (studentId, studentName, preference) => {
        const state = get();
        const allocNow = new Date();

        const availableDorms = state.dormitories.filter((d) => {
          if (d.occupiedBeds >= d.bedCount) return false;
          return d.beds.some(
            (b) =>
              !b.isOccupied &&
              (!b.isLocked ||
                (b.lockExpireTime && new Date(b.lockExpireTime) <= allocNow))
          );
        });

        const targetDorm = availableDorms[0];
        if (!targetDorm) {
          throw new Error('暂无可用床位');
        }

        const availableBed = targetDorm.beds.find(
          (b) =>
            !b.isOccupied &&
            (!b.isLocked ||
              (b.lockExpireTime && new Date(b.lockExpireTime) <= allocNow))
        );

        if (!availableBed) {
          throw new Error('暂无可用床位');
        }

        const expireTime = new Date(allocNow.getTime() + 30 * 60 * 1000);

        const allocation: AllocationResult = {
          id: generateId(),
          studentId,
          studentName,
          buildingName: targetDorm.buildingName,
          floor: targetDorm.floor,
          roomNumber: targetDorm.roomNumber,
          bedId: availableBed.id,
          bedNumber: availableBed.bedNumber,
          roommates: mockRoommates.slice(0, targetDorm.occupiedBeds),
          status: 'pending',
          expireTime: expireTime.toISOString(),
          createTime: allocNow.toISOString(),
        };

        const finalDorms = state.dormitories.map((d) =>
          d.id === targetDorm.id
            ? {
                ...d,
                beds: d.beds.map((b) =>
                  b.id === availableBed.id ? { ...b, isLocked: true, lockExpireTime: expireTime.toISOString() } : b
                ),
              }
            : d
        );

        set({
          allocationResults: [...state.allocationResults, allocation],
          dormitories: finalDorms,
        });

        return allocation;
      },

      confirmAllocation: (allocationId) =>
        set((state) => {
          const allocation = state.allocationResults.find((a) => a.id === allocationId);
          if (!allocation) return state;

          const now = new Date();

          let dormitoriesWithOldReleased = state.dormitories;
          let allocationsWithOldCancelled = state.allocationResults;

          const otherConfirmed = state.allocationResults.filter(
            (a) =>
              a.studentId === allocation.studentId &&
              a.status === 'confirmed' &&
              a.id !== allocationId
          );

          otherConfirmed.forEach((oldAlloc) => {
            dormitoriesWithOldReleased = dormitoriesWithOldReleased.map((d) => {
              if (
                d.buildingName === oldAlloc.buildingName &&
                d.roomNumber === oldAlloc.roomNumber
              ) {
                return {
                  ...d,
                  occupiedBeds: Math.max(0, d.occupiedBeds - 1),
                  beds: d.beds.map((b) =>
                    b.id === oldAlloc.bedId
                      ? {
                          ...b,
                          isOccupied: false,
                          isLocked: false,
                          studentId: undefined,
                          studentName: undefined,
                          checkInDate: undefined,
                          lockExpireTime: undefined,
                        }
                      : b
                  ),
                };
              }
              return d;
            });
            allocationsWithOldCancelled = allocationsWithOldCancelled.map((a) =>
              a.id === oldAlloc.id ? { ...a, status: 'cancelled' } : a
            );
          });

          return {
            allocationResults: allocationsWithOldCancelled.map((a) =>
              a.id === allocationId
                ? { ...a, status: 'confirmed', confirmTime: now.toISOString() }
                : a
            ),
            dormitories: dormitoriesWithOldReleased.map((d) =>
              d.buildingName === allocation.buildingName &&
              d.roomNumber === allocation.roomNumber
                ? {
                    ...d,
                    occupiedBeds: d.occupiedBeds + 1,
                    beds: d.beds.map((b) =>
                      b.id === allocation.bedId
                        ? {
                            ...b,
                            isOccupied: true,
                            isLocked: true,
                            studentId: allocation.studentId,
                            studentName: allocation.studentName,
                            checkInDate: now.toISOString().split('T')[0],
                            lockExpireTime: undefined,
                          }
                        : b
                    ),
                  }
                : d
            ),
          };
        }),

      cancelAllocation: (allocationId) =>
        set((state) => {
          const allocation = state.allocationResults.find((a) => a.id === allocationId);
          if (!allocation) return state;

          return {
            allocationResults: state.allocationResults.map((a) =>
              a.id === allocationId ? { ...a, status: 'cancelled' } : a
            ),
            dormitories: state.dormitories.map((d) =>
              d.buildingName === allocation.buildingName &&
              d.roomNumber === allocation.roomNumber
                ? {
                    ...d,
                    beds: d.beds.map((b) =>
                      b.id === allocation.bedId
                        ? { ...b, isLocked: false, lockExpireTime: undefined }
                        : b
                    ),
                  }
                : d
            ),
          };
        }),

      expireAllocation: (allocationId) =>
        set((state) => {
          const allocation = state.allocationResults.find((a) => a.id === allocationId);
          if (!allocation) return state;

          return {
            allocationResults: state.allocationResults.map((a) =>
              a.id === allocationId ? { ...a, status: 'expired' } : a
            ),
            dormitories: state.dormitories.map((d) =>
              d.buildingName === allocation.buildingName &&
              d.roomNumber === allocation.roomNumber
                ? {
                    ...d,
                    beds: d.beds.map((b) =>
                      b.id === allocation.bedId
                        ? { ...b, isLocked: false, lockExpireTime: undefined }
                        : b
                    ),
                  }
                : d
            ),
          };
        }),

      createCheckinRecord: (allocation, major, grade) => {
        const now = new Date();
        const record: CheckinRecord = {
          id: generateId(),
          studentId: allocation.studentId,
          studentName: allocation.studentName,
          studentAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${allocation.studentId}`,
          major,
          grade,
          buildingName: allocation.buildingName,
          floor: allocation.floor,
          roomNumber: allocation.roomNumber,
          bedNumber: allocation.bedNumber,
          checkinTime: now.toISOString(),
          qrCode: `dorm-checkin://${allocation.studentId}/${allocation.id}/${now.getTime()}`,
          status: 'pending',
          steps: [
            { id: 1, title: '身份验证', completed: true },
            { id: 2, title: '信息确认', completed: false },
            { id: 3, title: '领取钥匙', completed: false },
            { id: 4, title: '完成入住', completed: false },
          ],
        };

        set((state) => ({
          checkinRecords: [...state.checkinRecords, record],
        }));

        return record;
      },

      completeCheckin: (checkinId) =>
        set((state) => ({
          checkinRecords: state.checkinRecords.map((r) =>
            r.id === checkinId
              ? {
                  ...r,
                  status: 'completed',
                  steps: r.steps.map((s) => ({ ...s, completed: true })),
                }
              : r
          ),
        })),

      updateCheckinStep: (checkinId, stepId) =>
        set((state) => ({
          checkinRecords: state.checkinRecords.map((r) =>
            r.id === checkinId
              ? {
                  ...r,
                  steps: r.steps.map((s) =>
                    s.id <= stepId ? { ...s, completed: true } : s
                  ),
                }
              : r
          ),
        })),

      updateBedStatus: (dormId, bedId, data) =>
        set((state) => ({
          dormitories: state.dormitories.map((d) =>
            d.id === dormId
              ? {
                  ...d,
                  beds: d.beds.map((b) =>
                    b.id === bedId ? { ...b, ...data } : b
                  ),
                }
              : d
          ),
        })),

      resetAll: () =>
        set({
          dormitories: initialDormitories,
          repairOrders: initialRepairOrders,
          inspections: initialInspections,
          utilityBills: initialUtilityBills,
          checkoutApps: initialCheckoutApps,
          studentPreferences: initialStudentPreferences,
          allocationResults: initialAllocationResults,
          checkinRecords: initialCheckinRecords,
        }),
    }),
    {
      name: 'data-storage',
    }
  )
);
