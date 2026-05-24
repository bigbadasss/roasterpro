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
      <span className="text-sm text-gray-700 w-36 shrink-0">{label}</span>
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
        <h2 className="text-lg font-semibold text-gray-800">参数设置</h2>
        <p className="text-sm text-gray-500 mt-0.5">调整排班逻辑参数，修改后重新生成排班表即可生效</p>
      </div>

      <Section title="排班周期">
        <Row label="排班总周数">
          <select value={params.weekCount}
            onChange={(e) => update({ weekCount: Number(e.target.value) })}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n} 周</option>
            ))}
          </select>
        </Row>
        <Row label="新员工默认每周最少天数">
          <input type="number" min={0} max={7} value={params.defaultMinDaysPerWeek}
            onChange={(e) => update({ defaultMinDaysPerWeek: Number(e.target.value) })}
            className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </Row>
        <Row label="新员工默认每周最多天数">
          <input type="number" min={1} max={7} value={params.defaultMaxDaysPerWeek}
            onChange={(e) => update({ defaultMaxDaysPerWeek: Number(e.target.value) })}
            className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </Row>
      </Section>

      <Section title="排班评分权重" hint="数值越高，该因素对自动排班的影响越大；修改后重新生成排班表生效">
        <SliderRow label="门店偏好加分" value={params.weights.storeMatch} min={0} max={50}
          onChange={(v) => update({ weights: { ...params.weights, storeMatch: v } })} />
        <SliderRow label="日期偏好加分" value={params.weights.dayMatch} min={0} max={40}
          onChange={(v) => update({ weights: { ...params.weights, dayMatch: v } })} />
        <SliderRow label="时段偏好加分" value={params.weights.timeMatch} min={0} max={40}
          onChange={(v) => update({ weights: { ...params.weights, timeMatch: v } })} />
        <SliderRow label="均衡惩罚系数" value={params.weights.balancePenalty} min={0} max={10}
          onChange={(v) => update({ weights: { ...params.weights, balancePenalty: v } })} />
        <p className="text-xs text-gray-400">均衡惩罚：每个已分配班次扣此分数，数值越大排班越均匀</p>
      </Section>

      <Section title="替班推荐规则">
        <Toggle
          label="优先推荐相同门店的员工"
          hint="找替班时，优先显示偏好同一门店的员工"
          checked={params.substitute.preferSameStore}
          onChange={(v) => update({ substitute: { ...params.substitute, preferSameStore: v } })}
        />
        <Toggle
          label="优先推荐相近时段的员工"
          hint="找替班时，优先显示偏好时段与原班次接近的员工"
          checked={params.substitute.preferSameTime}
          onChange={(v) => update({ substitute: { ...params.substitute, preferSameTime: v } })}
        />
        <Toggle
          label="允许跨门店替班"
          hint="关闭后，只有偏好该门店的员工才会出现在替班列表"
          checked={params.substitute.allowAnyStore}
          onChange={(v) => update({ substitute: { ...params.substitute, allowAnyStore: v } })}
        />
      </Section>
    </div>
  );
}
