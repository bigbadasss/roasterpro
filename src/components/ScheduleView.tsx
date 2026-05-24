import { useState } from 'react';
import { addDays, format, parseISO } from 'date-fns';
import { useAppStore } from '../store';
import { generateSchedule } from '../lib/scheduler';
import type { ShiftAssignment, Employee, Store } from '../types';
import SwapModal from './SwapModal';

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function pad(h: number) { return String(h).padStart(2, '0'); }

const STORE_COLORS = [
  { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
  { bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' },
  { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' },
  { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
];
function storeColor(idx: number) { return STORE_COLORS[idx % STORE_COLORS.length]; }

type ViewMode = 'byEmployee' | 'byStore';

export default function ScheduleView() {
  const { employees, stores, requirements, schedule, setSchedule, params } = useAppStore();
  const [startDate, setStartDate] = useState<string>(() => format(getMonday(new Date()), 'yyyy-MM-dd'));
  const [viewMode, setViewMode] = useState<ViewMode>('byEmployee');
  const [selectedStoreId, setSelectedStoreId] = useState<string>(stores[0]?.id ?? '');
  const [swapTarget, setSwapTarget] = useState<ShiftAssignment | null>(null);

  const handleGenerate = () => {
    const start = parseISO(startDate);
    setSchedule(generateSchedule(employees, stores, requirements, start, params));
  };

  const weeks = Array.from({ length: params.weekCount }, (_, i) => i);
  const start = parseISO(startDate);

  const getAssignmentsForDate = (dateStr: string) =>
    schedule?.assignments.filter((a) => a.date === dateStr) ?? [];

  const getEmployeeName = (id: string) => employees.find((e) => e.id === id)?.name ?? id;
  const getStoreName = (id: string) => stores.find((s) => s.id === id)?.name ?? id;
  const storeIndex = (id: string) => stores.findIndex((s) => s.id === id);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 no-print">
        <div>
          <label className="text-sm font-medium text-gray-600 mr-2">Start date (Monday)</label>
          <input type="date"
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <button onClick={handleGenerate}
          className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-1.5">
          ⚡ Generate Schedule
        </button>
        {schedule && (
          <>
            <div className="flex border border-gray-200 rounded-lg overflow-hidden text-sm">
              <button onClick={() => setViewMode('byEmployee')}
                className={`px-3 py-1.5 ${viewMode === 'byEmployee' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>By Employee</button>
              <button onClick={() => setViewMode('byStore')}
                className={`px-3 py-1.5 ${viewMode === 'byStore' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>By Store</button>
            </div>
            <button onClick={() => window.print()}
              className="border border-gray-300 text-gray-600 px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
              🖨️ Print / Export PDF
            </button>
          </>
        )}
      </div>

      {!schedule && (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <div className="text-5xl mb-3">📅</div>
          <p>No schedule yet. Click "Generate Schedule" to start.</p>
        </div>
      )}

      {schedule && (
        <div>
          {/* Legend */}
          <div className="flex gap-3 mb-3 flex-wrap no-print">
            {stores.map((store, idx) => {
              const col = storeColor(idx);
              return (
                <div key={store.id} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${col.bg} ${col.text} ${col.border}`}>
                  {store.name}
                </div>
              );
            })}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border bg-gray-100 text-gray-600 border-gray-200">
              Click a shift to swap
            </div>
          </div>

          {viewMode === 'byEmployee' && (
            <ByEmployeeView
              employees={employees}
              weeks={weeks}
              start={start}
              getAssignmentsForDate={getAssignmentsForDate}
              getStoreName={getStoreName}
              storeIndex={storeIndex}
              onClickAssignment={setSwapTarget}
            />
          )}

          {viewMode === 'byStore' && (
            <ByStoreView
              stores={stores}
              selectedStoreId={selectedStoreId}
              setSelectedStoreId={setSelectedStoreId}
              weeks={weeks}
              start={start}
              getAssignmentsForDate={getAssignmentsForDate}
              getEmployeeName={getEmployeeName}
              onClickAssignment={setSwapTarget}
            />
          )}
        </div>
      )}

      {swapTarget && <SwapModal assignment={swapTarget} onClose={() => setSwapTarget(null)} />}
    </div>
  );
}

function AssignmentChip({ assignment, label, storeIdx, onClick }: {
  assignment: ShiftAssignment; label: string; storeIdx: number; onClick: (a: ShiftAssignment) => void;
}) {
  const col = storeColor(storeIdx);
  return (
    <div
      className={`rounded px-1.5 py-0.5 text-xs border cursor-pointer hover:opacity-80 transition-opacity leading-tight ${col.bg} ${col.text} ${col.border}`}
      title="Click to swap"
      onClick={() => onClick(assignment)}
    >
      <div className="font-medium">{label}</div>
      <div className="opacity-70">{pad(assignment.shiftStart)}:00–{pad(assignment.shiftEnd)}:00</div>
    </div>
  );
}

function ByEmployeeView({ employees, weeks, start, getAssignmentsForDate, getStoreName, storeIndex, onClickAssignment }: {
  employees: Employee[];
  weeks: number[];
  start: Date;
  getAssignmentsForDate: (d: string) => ShiftAssignment[];
  getStoreName: (id: string) => string;
  storeIndex: (id: string) => number;
  onClickAssignment: (a: ShiftAssignment) => void;
}) {
  return (
    <div className="space-y-4">
      {weeks.map((w) => {
        const weekStart = addDays(start, w * 7);
        const days = Array.from({ length: 7 }, (_, d) => addDays(weekStart, d));
        return (
          <div key={w} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
              <span className="font-medium text-gray-700 text-sm">
                Week {w + 1} · {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d')}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-4 py-2 font-medium text-gray-500 w-24">Employee</th>
                    {days.map((d) => (
                      <th key={d.toISOString()} className="px-2 py-2 font-medium text-gray-500 text-center min-w-[88px]">
                        <div>{DAY_SHORT[d.getDay()]}</div>
                        <div className="text-xs text-gray-400">{format(d, 'M/d')}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => {
                    const weeklyHours = days.reduce((sum, d) => {
                      const dateStr = format(d, 'yyyy-MM-dd');
                      return sum + getAssignmentsForDate(dateStr)
                        .filter((a) => a.employeeId === emp.id)
                        .reduce((s, a) => s + (a.shiftEnd - a.shiftStart), 0);
                    }, 0);
                    return (
                      <tr key={emp.id} className="border-b border-gray-50 last:border-0">
                        <td className="px-4 py-2 whitespace-nowrap">
                          <div className="font-medium text-gray-700">{emp.name}</div>
                          {weeklyHours > 0 && <div className="text-xs text-blue-500 mt-0.5">{weeklyHours}h</div>}
                        </td>
                        {days.map((d) => {
                          const dateStr = format(d, 'yyyy-MM-dd');
                          const assignments = getAssignmentsForDate(dateStr).filter((a) => a.employeeId === emp.id);
                          return (
                            <td key={dateStr} className="px-2 py-2 text-center">
                              <div className="flex flex-col gap-0.5 items-center">
                                {assignments.map((a) => (
                                  <AssignmentChip key={a.id} assignment={a} label={getStoreName(a.storeId)}
                                    storeIdx={storeIndex(a.storeId)} onClick={onClickAssignment} />
                                ))}
                                {assignments.length === 0 && <span className="text-gray-200">—</span>}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ByStoreView({ stores, selectedStoreId, setSelectedStoreId, weeks, start, getAssignmentsForDate, getEmployeeName, onClickAssignment }: {
  stores: Store[];
  selectedStoreId: string;
  setSelectedStoreId: (id: string) => void;
  weeks: number[];
  start: Date;
  getAssignmentsForDate: (d: string) => ShiftAssignment[];
  getEmployeeName: (id: string) => string;
  onClickAssignment: (a: ShiftAssignment) => void;
}) {
  const store = stores.find((s) => s.id === selectedStoreId);
  const storeIdx = stores.findIndex((s) => s.id === selectedStoreId);
  if (!store) return null;

  const slots = store.slotTemplates;

  return (
    <div className="space-y-4">
      {/* Store tabs */}
      <div className="flex gap-2 no-print">
        {stores.map((s) => (
          <button key={s.id} onClick={() => setSelectedStoreId(s.id)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-colors ${selectedStoreId === s.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}>
            {s.name}
          </button>
        ))}
      </div>

      {weeks.map((w) => {
        const weekStart = addDays(start, w * 7);
        const days = Array.from({ length: 7 }, (_, d) => addDays(weekStart, d));

        const weeklyHours = days.reduce((sum, d) => {
          const dateStr = format(d, 'yyyy-MM-dd');
          return sum + getAssignmentsForDate(dateStr)
            .filter((a) => a.storeId === selectedStoreId)
            .reduce((s, a) => s + (a.shiftEnd - a.shiftStart), 0);
        }, 0);

        return (
          <div key={w} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {/* Week header */}
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center justify-between">
              <span className="font-medium text-gray-700 text-sm">
                Week {w + 1} · {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d')}
              </span>
              {weeklyHours > 0 && (
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  {weeklyHours}h this week
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-4 py-2 font-medium text-gray-500 w-32">Shift</th>
                    {days.map((d) => {
                      const dateStr = format(d, 'yyyy-MM-dd');
                      const dayHours = getAssignmentsForDate(dateStr)
                        .filter((a) => a.storeId === selectedStoreId)
                        .reduce((s, a) => s + (a.shiftEnd - a.shiftStart), 0);
                      return (
                        <th key={d.toISOString()} className="px-2 py-2 font-medium text-gray-500 text-center min-w-[88px]">
                          <div>{DAY_SHORT[d.getDay()]}</div>
                          <div className="text-xs text-gray-400">{format(d, 'M/d')}</div>
                          {dayHours > 0 && <div className="text-xs text-blue-500 mt-0.5">{dayHours}h</div>}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot) => (
                    <tr key={slot.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-2 font-medium text-gray-600 whitespace-nowrap text-xs">
                        {pad(slot.start)}:00–{pad(slot.end)}:00
                      </td>
                      {days.map((d) => {
                        const dateStr = format(d, 'yyyy-MM-dd');
                        const assigned = getAssignmentsForDate(dateStr).filter(
                          (a) => a.storeId === selectedStoreId && a.shiftStart === slot.start && a.shiftEnd === slot.end
                        );
                        return (
                          <td key={dateStr} className="px-2 py-2">
                            <div className="flex flex-col gap-0.5">
                              {assigned.length > 0 ? (
                                assigned.map((a) => (
                                  <AssignmentChip key={a.id} assignment={a} label={getEmployeeName(a.employeeId)}
                                    storeIdx={storeIdx} onClick={onClickAssignment} />
                                ))
                              ) : (
                                <span className="text-gray-200 text-xs text-center">—</span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {slots.length === 0 && (
                    <tr><td colSpan={8} className="px-4 py-6 text-center text-gray-400 text-sm">No shifts configured</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Daily summary row */}
            <div className="border-t border-gray-100 grid bg-gray-50 text-xs text-gray-500"
              style={{ gridTemplateColumns: `128px repeat(7, 1fr)` }}>
              <div className="px-4 py-1.5 font-medium">Daily total</div>
              {days.map((d) => {
                const dateStr = format(d, 'yyyy-MM-dd');
                const count = getAssignmentsForDate(dateStr).filter((a) => a.storeId === selectedStoreId).length;
                const hours = getAssignmentsForDate(dateStr)
                  .filter((a) => a.storeId === selectedStoreId)
                  .reduce((s, a) => s + (a.shiftEnd - a.shiftStart), 0);
                return (
                  <div key={dateStr} className="px-2 py-1.5 text-center">
                    {count > 0 ? <span className="font-medium text-gray-700">{count} · {hours}h</span> : <span>—</span>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
