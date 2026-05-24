import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppData, Employee, Store, StaffRequirement, Schedule, ShiftAssignment, DayHours, DayOfWeek, SlotTemplate, SchedulingParams } from './types';

const DEFAULT_HOURS: Record<DayOfWeek, DayHours> = {
  0: { open: 10, close: 17 },
  1: { open: 9, close: 18 },
  2: { open: 9, close: 18 },
  3: { open: 9, close: 18 },
  4: { open: 9, close: 20 },
  5: { open: 9, close: 18 },
  6: { open: 10, close: 17 },
};

const DEFAULT_SLOTS: SlotTemplate[] = [
  { id: 'slot-early', start: 9, end: 17 },
  { id: 'slot-late', start: 10, end: 18 },
];

const DEFAULT_STORES: Store[] = [
  { id: 'store-a', name: 'Newstead', hours: { ...DEFAULT_HOURS }, slotTemplates: JSON.parse(JSON.stringify(DEFAULT_SLOTS)) },
  { id: 'store-b', name: 'West End', hours: { ...DEFAULT_HOURS }, slotTemplates: JSON.parse(JSON.stringify(DEFAULT_SLOTS)) },
];

function makeDefaultRequirements(stores: Store[]): StaffRequirement[] {
  const reqs: StaffRequirement[] = [];
  for (const store of stores) {
    for (let d = 0; d <= 6; d++) {
      const slotCounts: Record<string, number> = {};
      for (const slot of store.slotTemplates) slotCounts[slot.id] = 1;
      reqs.push({ storeId: store.id, dayOfWeek: d as DayOfWeek, slotCounts });
    }
  }
  return reqs;
}

const DEFAULT_PARAMS: SchedulingParams = {
  weekCount: 4,
  defaultMinDaysPerWeek: 2,
  defaultMaxDaysPerWeek: 5,
  weights: {
    storeMatch: 30,
    dayMatch: 20,
    timeMatch: 25,
    balancePenalty: 3,
  },
  substitute: {
    preferSameStore: true,
    preferSameTime: false,
    allowAnyStore: true,
  },
};

const DEFAULT_EMPLOYEES: Employee[] = Array.from({ length: 9 }, (_, i) => ({
  id: `emp-${i + 1}`,
  name: `Employee ${i + 1}`,
  preferredStoreIds: [DEFAULT_STORES[i % 2].id],
  preferredDays: [1, 2, 3, 4, 5] as DayOfWeek[],
  preferredStartHour: null,
  maxDaysPerWeek: DEFAULT_PARAMS.defaultMaxDaysPerWeek,
  minDaysPerWeek: DEFAULT_PARAMS.defaultMinDaysPerWeek,
}));

type AppStore = AppData & {
  setStores: (stores: Store[]) => void;
  updateStore: (store: Store) => void;
  addSlotTemplate: (storeId: string) => void;
  updateSlotTemplate: (storeId: string, slot: SlotTemplate) => void;
  removeSlotTemplate: (storeId: string, slotId: string) => void;
  setEmployees: (employees: Employee[]) => void;
  addEmployee: () => void;
  updateEmployee: (employee: Employee) => void;
  deleteEmployee: (id: string) => void;
  setRequirements: (requirements: StaffRequirement[]) => void;
  updateSlotCount: (storeId: string, dayOfWeek: DayOfWeek, slotId: string, count: number) => void;
  setSchedule: (schedule: Schedule | null) => void;
  updateAssignment: (assignment: ShiftAssignment) => void;
  deleteAssignment: (id: string) => void;
  updateParams: (params: SchedulingParams) => void;
};

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      stores: DEFAULT_STORES,
      employees: DEFAULT_EMPLOYEES,
      requirements: makeDefaultRequirements(DEFAULT_STORES),
      schedule: null,
      params: DEFAULT_PARAMS,

      setStores: (stores) => set({ stores }),
      updateStore: (store) =>
        set((s) => ({ stores: s.stores.map((x) => (x.id === store.id ? store : x)) })),

      addSlotTemplate: (storeId) =>
        set((s) => {
          const newSlot: SlotTemplate = { id: `slot-${Date.now()}`, start: 9, end: 17 };
          return {
            stores: s.stores.map((st) =>
              st.id === storeId ? { ...st, slotTemplates: [...st.slotTemplates, newSlot] } : st
            ),
            requirements: s.requirements.map((r) =>
              r.storeId === storeId
                ? { ...r, slotCounts: { ...r.slotCounts, [newSlot.id]: 1 } }
                : r
            ),
          };
        }),

      updateSlotTemplate: (storeId, slot) =>
        set((s) => ({
          stores: s.stores.map((st) =>
            st.id === storeId
              ? { ...st, slotTemplates: st.slotTemplates.map((sl) => (sl.id === slot.id ? slot : sl)) }
              : st
          ),
        })),

      removeSlotTemplate: (storeId, slotId) =>
        set((s) => ({
          stores: s.stores.map((st) =>
            st.id === storeId
              ? { ...st, slotTemplates: st.slotTemplates.filter((sl) => sl.id !== slotId) }
              : st
          ),
          requirements: s.requirements.map((r) => {
            if (r.storeId !== storeId) return r;
            const { [slotId]: _removed, ...rest } = r.slotCounts;
            return { ...r, slotCounts: rest };
          }),
        })),

      setEmployees: (employees) => set({ employees }),
      addEmployee: () =>
        set((s) => {
          const nextNum = s.employees.length + 1;
          return {
            employees: [
              ...s.employees,
              {
                id: `emp-${Date.now()}`,
                name: `Employee ${nextNum}`,
                preferredStoreIds: [s.stores[0]?.id ?? ''],
                preferredDays: [1, 2, 3, 4, 5] as DayOfWeek[],
                preferredStartHour: null,
                maxDaysPerWeek: s.params.defaultMaxDaysPerWeek,
                minDaysPerWeek: s.params.defaultMinDaysPerWeek,
              },
            ],
          };
        }),
      updateEmployee: (employee) =>
        set((s) => ({ employees: s.employees.map((x) => (x.id === employee.id ? employee : x)) })),
      deleteEmployee: (id) =>
        set((s) => ({
          employees: s.employees.filter((e) => e.id !== id),
          schedule: s.schedule
            ? { ...s.schedule, assignments: s.schedule.assignments.filter((a) => a.employeeId !== id) }
            : null,
        })),

      setRequirements: (requirements) => set({ requirements }),
      updateSlotCount: (storeId, dayOfWeek, slotId, count) =>
        set((s) => ({
          requirements: s.requirements.map((r) =>
            r.storeId === storeId && r.dayOfWeek === dayOfWeek
              ? { ...r, slotCounts: { ...r.slotCounts, [slotId]: count } }
              : r
          ),
        })),

      setSchedule: (schedule) => set({ schedule }),
      updateAssignment: (assignment) =>
        set((s) => ({
          schedule: s.schedule
            ? { ...s.schedule, assignments: s.schedule.assignments.map((a) => (a.id === assignment.id ? assignment : a)) }
            : null,
        })),
      deleteAssignment: (id) =>
        set((s) => ({
          schedule: s.schedule
            ? { ...s.schedule, assignments: s.schedule.assignments.filter((a) => a.id !== id) }
            : null,
        })),

      updateParams: (params) => set({ params }),
    }),
    { name: 'roasterpro-data-v4' }
  )
);
