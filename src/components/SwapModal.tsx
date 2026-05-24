import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { useAppStore } from '../store';
import { findSubstitutes } from '../lib/scheduler';
import type { ShiftAssignment } from '../types';

type Mode = 'choose' | 'substitute' | 'swap';

export default function SwapModal({ assignment, onClose }: { assignment: ShiftAssignment; onClose: () => void }) {
  const { employees, stores, schedule, updateAssignment, deleteAssignment, setSchedule, params } = useAppStore();
  const [mode, setMode] = useState<Mode>('choose');
  const [selectedSubId, setSelectedSubId] = useState<string>('');
  const [swapTargetId, setSwapTargetId] = useState<string>('');

  const employee = employees.find((e) => e.id === assignment.employeeId);
  const store = stores.find((s) => s.id === assignment.storeId);
  const dateStr = format(parseISO(assignment.date), 'MMM d');

  const allAssignments = schedule?.assignments ?? [];

  const substitutes = findSubstitutes(assignment, allAssignments, employees, params.substitute);

  const swappableAssignments = allAssignments.filter(
    (a) => a.id !== assignment.id && a.employeeId !== assignment.employeeId
  );

  const handleSubstitute = () => {
    if (!selectedSubId) return;
    updateAssignment({ ...assignment, employeeId: selectedSubId });
    onClose();
  };

  const handleSwap = () => {
    if (!swapTargetId) return;
    const other = allAssignments.find((a) => a.id === swapTargetId);
    if (!other || !schedule) return;
    const updatedAssignments = schedule.assignments.map((a) => {
      if (a.id === assignment.id) return { ...a, employeeId: other.employeeId };
      if (a.id === other.id) return { ...a, employeeId: assignment.employeeId };
      return a;
    });
    setSchedule({ ...schedule, assignments: updatedAssignments });
    onClose();
  };

  const handleDelete = () => {
    deleteAssignment(assignment.id);
    onClose();
  };

  const getEmpName = (id: string) => employees.find((e) => e.id === id)?.name ?? id;
  const getStoreName = (id: string) => stores.find((s) => s.id === id)?.name ?? id;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-base">Shift Actions</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            {employee?.name} · {store?.name} · {dateStr} · {String(assignment.shiftStart).padStart(2,'0')}:00–{String(assignment.shiftEnd).padStart(2,'0')}:00
          </p>
        </div>

        <div className="px-6 py-4 space-y-3">
          {mode === 'choose' && (
            <>
              <button
                onClick={() => setMode('substitute')}
                className="w-full text-left border border-gray-200 rounded-xl px-4 py-3 hover:border-blue-400 hover:bg-blue-50 transition-colors"
              >
                <div className="font-medium text-gray-800">🔄 Find Substitute</div>
                <div className="text-sm text-gray-500 mt-0.5">Employee is absent — find someone to cover this shift</div>
              </button>
              <button
                onClick={() => setMode('swap')}
                className="w-full text-left border border-gray-200 rounded-xl px-4 py-3 hover:border-blue-400 hover:bg-blue-50 transition-colors"
              >
                <div className="font-medium text-gray-800">↔️ Swap Shifts</div>
                <div className="text-sm text-gray-500 mt-0.5">Exchange this shift with another employee's shift</div>
              </button>
              <button
                onClick={handleDelete}
                className="w-full text-left border border-red-200 rounded-xl px-4 py-3 hover:border-red-400 hover:bg-red-50 transition-colors"
              >
                <div className="font-medium text-red-600">🗑 Remove Shift</div>
                <div className="text-sm text-red-400 mt-0.5">Remove from the schedule</div>
              </button>
            </>
          )}

          {mode === 'substitute' && (
            <div className="space-y-3">
              <button onClick={() => setMode('choose')} className="text-sm text-gray-500 hover:text-gray-700">← Back</button>
              <p className="text-sm font-medium text-gray-700">Select a substitute:</p>
              {substitutes.length === 0 && (
                <p className="text-sm text-gray-400 py-4 text-center">No available employees on this day</p>
              )}
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {substitutes.map((emp) => (
                  <label
                    key={emp.id}
                    className={`flex items-center gap-3 border rounded-xl px-4 py-3 cursor-pointer transition-colors ${
                      selectedSubId === emp.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="sub"
                      value={emp.id}
                      checked={selectedSubId === emp.id}
                      onChange={() => setSelectedSubId(emp.id)}
                      className="accent-blue-600"
                    />
                    <div>
                      <div className="font-medium text-gray-800 text-sm">{emp.name}</div>
                      <div className="text-xs text-gray-500">
                        Prefers: {emp.preferredStoreIds.map((id) => getStoreName(id)).join(', ') || 'Any store'}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              <button
                disabled={!selectedSubId}
                onClick={handleSubstitute}
                className="w-full bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Confirm Substitute
              </button>
            </div>
          )}

          {mode === 'swap' && (
            <div className="space-y-3">
              <button onClick={() => setMode('choose')} className="text-sm text-gray-500 hover:text-gray-700">← Back</button>
              <p className="text-sm font-medium text-gray-700">Select a shift to swap with:</p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {swappableAssignments.slice(0, 30).map((a) => (
                  <label
                    key={a.id}
                    className={`flex items-center gap-3 border rounded-xl px-4 py-3 cursor-pointer transition-colors ${
                      swapTargetId === a.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="swap"
                      value={a.id}
                      checked={swapTargetId === a.id}
                      onChange={() => setSwapTargetId(a.id)}
                      className="accent-blue-600"
                    />
                    <div className="text-sm">
                      <span className="font-medium text-gray-800">{getEmpName(a.employeeId)}</span>
                      <span className="text-gray-500 ml-2">{getStoreName(a.storeId)} · {format(parseISO(a.date), 'M/d')} · {String(a.shiftStart).padStart(2,'0')}:00–{String(a.shiftEnd).padStart(2,'0')}:00</span>
                    </div>
                  </label>
                ))}
              </div>
              <button
                disabled={!swapTargetId}
                onClick={handleSwap}
                className="w-full bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Confirm Swap
              </button>
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t border-gray-100">
          <button onClick={onClose} className="w-full text-sm text-gray-500 hover:text-gray-700">Cancel</button>
        </div>
      </div>
    </div>
  );
}
