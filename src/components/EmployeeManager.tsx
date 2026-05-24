import { useState } from 'react';
import { useAppStore } from '../store';
import type { Employee, DayOfWeek } from '../types';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS: DayOfWeek[] = [0, 1, 2, 3, 4, 5, 6];

function EmployeeForm({
  employee,
  onSave,
  onCancel,
  onDelete,
}: {
  employee: Employee;
  onSave: (e: Employee) => void;
  onCancel: () => void;
  onDelete: () => void;
}) {
  const stores = useAppStore((s) => s.stores);
  const [form, setForm] = useState<Employee>({ ...employee });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const toggleDay = (d: DayOfWeek) => {
    setForm((f) => ({
      ...f,
      preferredDays: f.preferredDays.includes(d) ? f.preferredDays.filter((x) => x !== d) : [...f.preferredDays, d],
    }));
  };

  const toggleStore = (storeId: string) => {
    setForm((f) => ({
      ...f,
      preferredStoreIds: f.preferredStoreIds.includes(storeId)
        ? f.preferredStoreIds.filter((x) => x !== storeId)
        : [...f.preferredStoreIds, storeId],
    }));
  };

  return (
    <div className="bg-white border border-blue-300 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">Name</label>
        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-xs text-red-400 hover:text-red-600 transition-colors"
          >
            Delete employee
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-red-500">Are you sure?</span>
            <button onClick={onDelete} className="text-xs font-medium text-red-600 hover:text-red-700">Delete</button>
            <button onClick={() => setConfirmDelete(false)} className="text-xs text-gray-500 hover:text-gray-700">Cancel</button>
          </div>
        )}
      </div>

      <input
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={form.name}
        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Preferred stores</label>
        <div className="flex gap-2 flex-wrap">
          {stores.map((store) => (
            <button
              key={store.id}
              onClick={() => toggleStore(store.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                form.preferredStoreIds.includes(store.id)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {store.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Preferred days</label>
        <div className="flex gap-1.5">
          {DAYS.map((d) => (
            <button
              key={d}
              onClick={() => toggleDay(d)}
              className={`w-9 h-9 rounded-full text-xs font-medium border transition-colors ${
                form.preferredDays.includes(d)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {DAY_LABELS[d].slice(0, 2)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Preferred start time</label>
        <div className="flex items-center gap-3">
          <select
            value={form.preferredStartHour ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, preferredStartHour: e.target.value === '' ? null : Number(e.target.value) }))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Any time</option>
            {Array.from({ length: 13 }, (_, i) => i + 9).map((h) => (
              <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
            ))}
          </select>
          {form.preferredStartHour !== null && (
            <span className="text-sm text-gray-500">
              ~{String(form.preferredStartHour).padStart(2, '0')}:00 – {String(form.preferredStartHour + 8).padStart(2, '0')}:00
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Min days / week</label>
          <input
            type="number" min={0} max={7}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.minDaysPerWeek}
            onChange={(e) => setForm((f) => ({ ...f, minDaysPerWeek: Number(e.target.value) }))}
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Max days / week</label>
          <input
            type="number" min={1} max={7}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.maxDaysPerWeek}
            onChange={(e) => setForm((f) => ({ ...f, maxDaysPerWeek: Number(e.target.value) }))}
          />
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={() => onSave(form)}
          className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Save
        </button>
        <button
          onClick={onCancel}
          className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function EmployeeManager() {
  const { employees, stores, updateEmployee, addEmployee, deleteEmployee } = useAppStore();
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAdd = () => {
    addEmployee();
    setTimeout(() => {
      const store = useAppStore.getState();
      const newest = store.employees[store.employees.length - 1];
      if (newest) setEditingId(newest.id);
    }, 50);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Employees</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{employees.length} employees</span>
          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-1"
          >
            <span className="text-base leading-none">+</span> Add Employee
          </button>
        </div>
      </div>

      {employees.map((emp) =>
        editingId === emp.id ? (
          <EmployeeForm
            key={emp.id}
            employee={emp}
            onSave={(updated) => { updateEmployee(updated); setEditingId(null); }}
            onCancel={() => setEditingId(null)}
            onDelete={() => { deleteEmployee(emp.id); setEditingId(null); }}
          />
        ) : (
          <div
            key={emp.id}
            className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between hover:border-blue-300 transition-colors cursor-pointer"
            onClick={() => setEditingId(emp.id)}
          >
            <div>
              <p className="font-medium text-gray-800">{emp.name}</p>
              <div className="flex gap-3 mt-1 text-xs text-gray-500 flex-wrap">
                <span>
                  {emp.preferredStoreIds.length > 0
                    ? emp.preferredStoreIds.map((id) => stores.find((s) => s.id === id)?.name).join(' > ')
                    : 'Any store'}
                </span>
                <span>
                  {emp.preferredDays.length > 0
                    ? [...emp.preferredDays].sort().map((d) => DAY_LABELS[d].slice(0, 2)).join(' ')
                    : 'Any day'}
                </span>
                <span>{emp.preferredStartHour !== null && emp.preferredStartHour !== undefined
                  ? `Starts ${String(emp.preferredStartHour).padStart(2, '0')}:00`
                  : 'Any time'}</span>
                <span>{emp.minDaysPerWeek}–{emp.maxDaysPerWeek} days/wk</span>
              </div>
            </div>
            <span className="text-gray-400 text-sm ml-4 shrink-0">Edit ›</span>
          </div>
        )
      )}

      {employees.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">👥</div>
          <p>No employees yet. Click "Add Employee" to start.</p>
        </div>
      )}
    </div>
  );
}
