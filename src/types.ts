export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type DayHours = {
  open: number;
  close: number;
};

export type SlotTemplate = {
  id: string;
  start: number; // e.g. 9
  end: number;   // e.g. 17
};

export type Store = {
  id: string;
  name: string;
  hours: Record<DayOfWeek, DayHours>;
  slotTemplates: SlotTemplate[];
};

export type Employee = {
  id: string;
  name: string;
  preferredStoreIds: string[];
  preferredDays: DayOfWeek[];
  preferredStartHour: number | null; // 9–21, null = any
  maxDaysPerWeek: number;
  minDaysPerWeek: number;
};

export type StaffRequirement = {
  storeId: string;
  dayOfWeek: DayOfWeek;
  slotCounts: Record<string, number>; // slotId -> headcount
};

export type ShiftAssignment = {
  id: string;
  employeeId: string;
  storeId: string;
  date: string;
  shiftStart: number;
  shiftEnd: number;
};

export type Schedule = {
  id: string;
  startDate: string;
  assignments: ShiftAssignment[];
  generatedAt: string;
};

export type SchedulingWeights = {
  storeMatch: number;     // bonus when store preference matches (0–50)
  dayMatch: number;       // bonus when day preference matches (0–40)
  timeMatch: number;      // bonus when preferred start hour matches exactly (0–40)
  balancePenalty: number; // penalty per existing total assignment (0–10)
};

export type SubstituteRules = {
  preferSameStore: boolean;  // sort substitutes by store preference first
  preferSameTime: boolean;   // sort by proximity to original shift start
  allowAnyStore: boolean;    // if false, only employees who prefer that store can substitute
};

export type SchedulingParams = {
  weekCount: number;
  defaultMinDaysPerWeek: number;
  defaultMaxDaysPerWeek: number;
  weights: SchedulingWeights;
  substitute: SubstituteRules;
};

export type AppData = {
  stores: Store[];
  employees: Employee[];
  requirements: StaffRequirement[];
  schedule: Schedule | null;
  params: SchedulingParams;
};
