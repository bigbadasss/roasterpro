import { useState } from 'react';
import EmployeeManager from './components/EmployeeManager';
import StoreSettings from './components/StoreSettings';
import ScheduleView from './components/ScheduleView';
import Params from './components/Params';

type Tab = 'schedule' | 'employees' | 'store' | 'params';

const TABS: { id: Tab; label: string }[] = [
  { id: 'schedule', label: '📅 Schedule' },
  { id: 'employees', label: '👥 Employees' },
  { id: 'store', label: '🏪 Stores' },
  { id: 'params', label: '⚙️ Settings' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('schedule');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 no-print">
        <div className="max-w-6xl mx-auto px-4 flex items-center gap-6 h-14">
          <h1 className="font-bold text-gray-800 text-base whitespace-nowrap">☕ RoasterPro</h1>
          <nav className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {tab === 'schedule' && <ScheduleView />}
        {tab === 'employees' && <EmployeeManager />}
        {tab === 'store' && <StoreSettings />}
        {tab === 'params' && <Params />}
      </main>
    </div>
  );
}
