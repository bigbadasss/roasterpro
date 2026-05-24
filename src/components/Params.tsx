import { useAppStore } from '../store';
import type { SchedulingParams } from '../types';

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-gray-800">{title}</h3>
        {hint && <p className="text-xs text-gray-500 mt-0.5">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label className="text-sm text-gray-700">{label}</label>
      {children}
    </div>
  );
}

function SliderRow({ label, value, min, max, onChange }: {
  label: string; value: number; min: number; max: number; onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-700 w-40 shrink-0">{label}</span>
      <input type="range" min={min} max={max} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-blue-600" />
      <span className="text-sm font-mono text-gray-800 w-8 text-right">{value}</span>
    </div>
  );
}

function Toggle({ label, hint, checked, onChange }: {
  label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm text-gray-700">{label}</p>
        {hint && <p className="text-xs text-gray-400 mt-0.5">{hint}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${checked ? 'bg-blue-600' : 'bg-gray-300'}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );
}

export default function Params() {
  const { params, updateParams } = useAppStore();

  const update = (patch: Partial<SchedulingParams>) => updateParams({ ...params, ...patch });

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="mb-2">
        <h2 className="text-lg font-semibold text-gray-800">Settings</h2>
        <p className="text-sm text-gray-500 mt-0.5">Adjust scheduling parameters. Regenerate the schedule after making changes.</p>
      </div>

      <Section title="Schedule Period">
        <Row label="Total weeks">
          <select value={params.weekCount}
            onChange={(e) => update({ weekCount: Number(e.target.value) })}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n} {n === 1 ? 'week' : 'weeks'}</option>
            ))}
          </select>
        </Row>
        <Row label="New employee default min days/week">
          <input type="number" min={0} max={7} value={params.defaultMinDaysPerWeek}
            onChange={(e) => update({ defaultMinDaysPerWeek: Number(e.target.value) })}
            className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </Row>
        <Row label="New employee default max days/week">
          <input type="number" min={1} max={7} value={params.defaultMaxDaysPerWeek}
            onChange={(e) => update({ defaultMaxDaysPerWeek: Number(e.target.value) })}
            className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </Row>
      </Section>

      <Section title="Scoring Weights" hint="Higher values give more weight to that factor when auto-scheduling. Regenerate to apply.">
        <SliderRow label="Store preference bonus" value={params.weights.storeMatch} min={0} max={50}
          onChange={(v) => update({ weights: { ...params.weights, storeMatch: v } })} />
        <SliderRow label="Day preference bonus" value={params.weights.dayMatch} min={0} max={40}
          onChange={(v) => update({ weights: { ...params.weights, dayMatch: v } })} />
        <SliderRow label="Time preference bonus" value={params.weights.timeMatch} min={0} max={40}
          onChange={(v) => update({ weights: { ...params.weights, timeMatch: v } })} />
        <SliderRow label="Balance penalty" value={params.weights.balancePenalty} min={0} max={10}
          onChange={(v) => update({ weights: { ...params.weights, balancePenalty: v } })} />
        <p className="text-xs text-gray-400">Balance penalty: deducted per existing assignment. Higher = more even distribution.</p>
      </Section>

      <Section title="Substitute Rules">
        <Toggle
          label="Prefer same-store employees"
          hint="Show employees who prefer the same store first"
          checked={params.substitute.preferSameStore}
          onChange={(v) => update({ substitute: { ...params.substitute, preferSameStore: v } })}
        />
        <Toggle
          label="Prefer similar time-slot employees"
          hint="Show employees with shift preferences closest to the original time first"
          checked={params.substitute.preferSameTime}
          onChange={(v) => update({ substitute: { ...params.substitute, preferSameTime: v } })}
        />
        <Toggle
          label="Allow cross-store substitution"
          hint="When off, only employees who prefer this store appear in the substitute list"
          checked={params.substitute.allowAnyStore}
          onChange={(v) => update({ substitute: { ...params.substitute, allowAnyStore: v } })}
        />
      </Section>
    </div>
  );
}
