import { useState } from 'react';
import { useAppStore } from '../store';
import type { Store, DayOfWeek, DayHours } from '../types';

const DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6, 0];
const DAY_LABELS: Record<DayOfWeek, string> = { 1: '周一', 2: '周二', 3: '周三', 4: '周四', 5: '周五', 6: '周六', 0: '周日' };
const DAY_SHORT: Record<DayOfWeek, string> = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 0: '日' };
const HOUR_OPTIONS = Array.from({ length: 18 }, (_, i) => i + 6);
const PRESETS = [
  { label: '标准 9–18', open: 9, close: 18 },
  { label: '延长 9–20', open: 9, close: 20 },
  { label: '早市 7–15', open: 7, close: 15 },
  { label: '周末 10–17', open: 10, close: 17 },
];
const APPLY_TARGETS = [
  { label: '全部', days: [1, 2, 3, 4, 5, 6, 0] as DayOfWeek[] },
  { label: '平日', days: [1, 2, 3, 4, 5] as DayOfWeek[] },
  { label: '周末', days: [6, 0] as DayOfWeek[] },
];

const SLOT_HOUR_OPTIONS = Array.from({ length: 16 }, (_, i) => i + 7); // 7–22

function pad(h: number) { return String(h).padStart(2, '0'); }

function HourSelect({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(Number(e.target.value))}
      className="border border-gray-300 rounded px-1 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
      {HOUR_OPTIONS.map((h) => <option key={h} value={h}>{pad(h)}:00</option>)}
    </select>
  );
}

function StoreForm({ store, onSave, onCancel }: { store: Store; onSave: (s: Store) => void; onCancel: () => void }) {
  const [form, setForm] = useState<Store>(JSON.parse(JSON.stringify(store)));
  const [selectedPreset, setSelectedPreset] = useState<{ open: number; close: number } | null>(null);
  const [applyTarget, setApplyTarget] = useState(APPLY_TARGETS[0]);

  const setHour = (dow: DayOfWeek, field: keyof DayHours, value: number) =>
    setForm((f) => ({ ...f, hours: { ...f.hours, [dow]: { ...f.hours[dow], [field]: value } } }));

  const applyPreset = () => {
    if (!selectedPreset) return;
    setForm((f) => {
      const newHours = { ...f.hours };
      for (const d of applyTarget.days) newHours[d] = { open: selectedPreset.open, close: selectedPreset.close };
      return { ...f, hours: newHours };
    });
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">门店名称</label>
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
      </div>
      <div>
        <div className="flex flex-wrap gap-2 mb-2 items-center">
          <span className="text-xs text-gray-500 font-medium">营业时间预设：</span>
          {PRESETS.map((p) => (
            <button key={p.label} type="button" onClick={() => setSelectedPreset(p)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${selectedPreset?.open === p.open && selectedPreset?.close === p.close ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}>
              {p.label}
            </button>
          ))}
          <span className="text-xs text-gray-400 mx-1">→</span>
          {APPLY_TARGETS.map((t) => (
            <button key={t.label} type="button" onClick={() => setApplyTarget(t)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${applyTarget.label === t.label ? 'bg-gray-700 text-white border-gray-700' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-500'}`}>
              {t.label}
            </button>
          ))}
          <button type="button" disabled={!selectedPreset} onClick={applyPreset}
            className="px-3 py-1 rounded-full text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed">套用</button>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-3 py-2 text-xs font-medium text-gray-500 w-14"></th>
              {DAYS.map((d) => <th key={d} className="px-1.5 py-2 text-xs font-medium text-gray-600 text-center">{DAY_SHORT[d]}</th>)}
            </tr></thead>
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="px-3 py-2 text-xs font-medium text-gray-500">开店</td>
                {DAYS.map((d) => <td key={d} className="px-1 py-1.5"><HourSelect value={form.hours[d].open} onChange={(v) => setHour(d, 'open', v)} /></td>)}
              </tr>
              <tr>
                <td className="px-3 py-2 text-xs font-medium text-gray-500">关店</td>
                {DAYS.map((d) => <td key={d} className="px-1 py-1.5"><HourSelect value={form.hours[d].close} onChange={(v) => setHour(d, 'close', v)} /></td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={() => onSave(form)} className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 transition-colors">保存</button>
        <button onClick={onCancel} className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm font-medium hover:bg-gray-50 transition-colors">取消</button>
      </div>
    </div>
  );
}

export default function StoreSettings() {
  const { stores, requirements, updateStore, addSlotTemplate, updateSlotTemplate, removeSlotTemplate, updateSlotCount } = useAppStore();
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {/* Store info */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">门店信息</h2>
        <div className="space-y-3">
          {stores.map((store) =>
            editingStoreId === store.id ? (
              <StoreForm key={store.id} store={store}
                onSave={(updated) => { updateStore(updated); setEditingStoreId(null); }}
                onCancel={() => setEditingStoreId(null)} />
            ) : (
              <div key={store.id}
                className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between hover:border-blue-300 cursor-pointer transition-colors"
                onClick={() => setEditingStoreId(store.id)}>
                <div>
                  <p className="font-medium text-gray-800">{store.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {DAYS.map((d) => `${DAY_SHORT[d]} ${store.hours[d].open}–${store.hours[d].close}`).join(' · ')}
                  </p>
                </div>
                <span className="text-gray-400 text-sm">编辑 ›</span>
              </div>
            )
          )}
        </div>
      </div>

      {/* Per-store slot + staffing config */}
      {stores.map((store) => {
        const slots = store.slotTemplates;
        return (
          <div key={store.id}>
            <h2 className="text-lg font-semibold text-gray-800 mb-1">{store.name} · 时段与人数</h2>
            <p className="text-sm text-gray-500 mb-3">设置班次时段，并配置每天各时段所需人数</p>

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-2">
              {/* Header row */}
              <div className="bg-gray-50 border-b border-gray-200 grid text-sm font-medium text-gray-600"
                style={{ gridTemplateColumns: `200px repeat(7, 1fr)` }}>
                <div className="px-4 py-2.5 text-gray-500 text-xs">时段</div>
                {DAYS.map((d) => (
                  <div key={d} className="px-2 py-2.5 text-center text-xs">{DAY_LABELS[d]}</div>
                ))}
              </div>

              {/* Slot rows */}
              {slots.map((slot) => {
                return (
                  <div key={slot.id} className="border-b border-gray-100 last:border-0 grid items-center"
                    style={{ gridTemplateColumns: `200px repeat(7, 1fr)` }}>
                    {/* Slot label + editors */}
                    <div className="px-3 py-2 flex items-center gap-1.5">
                      <select value={slot.start} onChange={(e) => updateSlotTemplate(store.id, { ...slot, start: Number(e.target.value) })}
                        className="w-16 border border-gray-300 rounded px-1 py-1 text-xs text-center bg-white focus:outline-none focus:ring-1 focus:ring-blue-500">
                        {SLOT_HOUR_OPTIONS.map((h) => <option key={h} value={h}>{pad(h)}:00</option>)}
                      </select>
                      <span className="text-gray-400 text-xs">–</span>
                      <select value={slot.end} onChange={(e) => updateSlotTemplate(store.id, { ...slot, end: Number(e.target.value) })}
                        className="w-16 border border-gray-300 rounded px-1 py-1 text-xs text-center bg-white focus:outline-none focus:ring-1 focus:ring-blue-500">
                        {SLOT_HOUR_OPTIONS.map((h) => <option key={h} value={h}>{pad(h)}:00</option>)}
                      </select>
                      <button onClick={() => removeSlotTemplate(store.id, slot.id)}
                        className="ml-1 text-gray-300 hover:text-red-400 text-base leading-none transition-colors" title="删除此时段">×</button>
                    </div>
                    {/* Count per day */}
                    {DAYS.map((d) => {
                      const req = requirements.find((r) => r.storeId === store.id && r.dayOfWeek === d);
                      const count = req?.slotCounts[slot.id] ?? 0;
                      return (
                        <div key={d} className="px-2 py-2 flex justify-center">
                          <input type="number" min={0} max={20}
                            className="w-11 border border-gray-300 rounded-lg px-1 py-1 text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={count}
                            onChange={(e) => updateSlotCount(store.id, d, slot.id, Number(e.target.value))} />
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {slots.length === 0 && (
                <div className="px-4 py-6 text-center text-gray-400 text-sm">尚未添加时段，点击下方"增加时段"</div>
              )}
            </div>

            <button onClick={() => addSlotTemplate(store.id)}
              className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium px-1">
              <span className="text-lg leading-none">+</span> 增加时段
            </button>
          </div>
        );
      })}
    </div>
  );
}
