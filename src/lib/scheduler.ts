import { addDays, format, getDay } from 'date-fns';
import type { Employee, Store, StaffRequirement, Schedule, ShiftAssignment, DayOfWeek, SlotTemplate, SchedulingParams, SchedulingWeights, SubstituteRules } from '../types';

function scoreEmployee(
  emp: Employee,
  store: Store,
  slot: SlotTemplate,
  date: Date,
  assignedTodayMap: Map<string, string>,
  weekCounts: Map<string, number>,
  totalCounts: Map<string, number>,
  weights: SchedulingWeights
): number {
  const assignedStore = assignedTodayMap.get(emp.id);
  if (assignedStore && assignedStore !== store.id) return -9999;
  if (assignedStore === store.id) return -9999;

  const weekCount = weekCounts.get(emp.id) ?? 0;
  if (weekCount >= emp.maxDaysPerWeek) return -9999;

  let score = 0;
  const dow = getDay(date) as DayOfWeek;

  const storeRank = emp.preferredStoreIds.indexOf(store.id);
  if (storeRank === 0) score += weights.storeMatch;
  else if (storeRank > 0) score += Math.round(weights.storeMatch / 2);
  else score -= Math.round(weights.storeMatch / 3);

  if (emp.preferredDays.includes(dow)) score += weights.dayMatch;

  if (emp.preferredStartHour !== null && emp.preferredStartHour !== undefined) {
    const diff = Math.abs(slot.start - emp.preferredStartHour);
    if (diff === 0) score += weights.timeMatch;
    else if (diff === 1) score += Math.round(weights.timeMatch / 2);
    else if (diff <= 2) score += Math.round(weights.timeMatch / 6);
    else score -= diff * Math.round(weights.timeMatch / 6);
  }

  const total = totalCounts.get(emp.id) ?? 0;
  score -= total * weights.balancePenalty;

  return score;
}

let idCounter = 0;
function genId() {
  return `asgn-${Date.now()}-${++idCounter}`;
}

export function generateSchedule(
  employees: Employee[],
  stores: Store[],
  requirements: StaffRequirement[],
  startDate: Date,
  params: SchedulingParams
): Schedule {
  const assignments: ShiftAssignment[] = [];
  const totalCounts = new Map<string, number>();

  for (let week = 0; week < params.weekCount; week++) {
    const weekCounts = new Map<string, number>();

    for (let day = 0; day < 7; day++) {
      const date = addDays(startDate, week * 7 + day);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dow = getDay(date) as DayOfWeek;
      const assignedTodayMap = new Map<string, string>();

      for (const store of stores) {
        const req = requirements.find((r) => r.storeId === store.id && r.dayOfWeek === dow);
        if (!req) continue;

        for (const slot of store.slotTemplates) {
          const count = req.slotCounts[slot.id] ?? 0;
          if (count <= 0) continue;

          const candidates = employees
            .map((emp) => ({
              emp,
              score: scoreEmployee(emp, store, slot, date, assignedTodayMap, weekCounts, totalCounts, params.weights),
            }))
            .filter((c) => c.score > -1000)
            .sort((a, b) => b.score - a.score);

          for (const { emp } of candidates.slice(0, count)) {
            assignments.push({
              id: genId(),
              employeeId: emp.id,
              storeId: store.id,
              date: dateStr,
              shiftStart: slot.start,
              shiftEnd: slot.end,
            });
            assignedTodayMap.set(emp.id, store.id);
            weekCounts.set(emp.id, (weekCounts.get(emp.id) ?? 0) + 1);
            totalCounts.set(emp.id, (totalCounts.get(emp.id) ?? 0) + 1);
          }
        }
      }
    }
  }

  return {
    id: `schedule-${Date.now()}`,
    startDate: format(startDate, 'yyyy-MM-dd'),
    assignments,
    generatedAt: new Date().toISOString(),
  };
}

export function findSubstitutes(
  assignment: ShiftAssignment,
  allAssignments: ShiftAssignment[],
  employees: Employee[],
  rules: SubstituteRules
): Employee[] {
  const busyOnDate = new Set(
    allAssignments.filter((a) => a.date === assignment.date && a.id !== assignment.id).map((a) => a.employeeId)
  );

  let candidates = employees.filter((emp) => emp.id !== assignment.employeeId && !busyOnDate.has(emp.id));

  if (!rules.allowAnyStore) {
    candidates = candidates.filter((emp) => emp.preferredStoreIds.includes(assignment.storeId));
  }

  candidates.sort((a, b) => {
    let scoreA = 0, scoreB = 0;
    if (rules.preferSameStore) {
      if (a.preferredStoreIds[0] === assignment.storeId) scoreA += 10;
      if (b.preferredStoreIds[0] === assignment.storeId) scoreB += 10;
    }
    if (rules.preferSameTime) {
      const diffA = a.preferredStartHour !== null ? Math.abs(a.preferredStartHour - assignment.shiftStart) : 99;
      const diffB = b.preferredStartHour !== null ? Math.abs(b.preferredStartHour - assignment.shiftStart) : 99;
      scoreA += Math.max(0, 10 - diffA * 2);
      scoreB += Math.max(0, 10 - diffB * 2);
    }
    return scoreB - scoreA;
  });

  return candidates;
}
