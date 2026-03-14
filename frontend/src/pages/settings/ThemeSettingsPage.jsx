import { Sun, Moon, Monitor } from 'lucide-react';
import { useUIStore } from '../../store/tripStore';

/**
 * Function 1.3 — Feature A: Dark/Light Mode Toggle
 * Uses Zustand global state to toggle dark/light mode site-wide.
 */
const ThemePreviewCard = ({ mode }) => {
  const isDark = mode === 'dark';
  const bg = isDark ? '#0f172a' : '#f8fafc';
  const text = isDark ? '#ffffff' : '#0f172a';
  const textSub = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(15,23,42,0.6)';
  const cardBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const border = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

  return (
    <div className="rounded-2xl border p-6 transition-all duration-500"
      style={{ backgroundColor: bg, borderColor: border }}>
      <div className="flex items-center gap-2 mb-6">
        <Monitor className="w-4 h-4" style={{ color: text }} />
        <h3 className="text-base font-semibold" style={{ color: text }}>Live Preview</h3>
      </div>
      <div className="rounded-xl border p-5 mb-4 transition-all"
        style={{ backgroundColor: cardBg, borderColor: border }}>
        <h4 className="font-semibold mb-2" style={{ color: text }}>Sample Trip Card</h4>
        <p className="text-sm" style={{ color: textSub }}>Tokyo, Japan — 5 days</p>
      </div>
      <p className="text-xs text-center" style={{ color: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(15,23,42,0.35)' }}>
        Mode: {mode}
      </p>
    </div>
  );
};

const ThemeSettingsPage = () => {
  const mode = useUIStore((s) => s.theme);
  const setMode = useUIStore((s) => s.setTheme);
  const isDark = mode === 'dark';

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Theme Settings</h1>
        <p className="text-white/40 text-sm mt-1">Function 1.3 — Dark/Light mode toggle</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            Display Mode
            <span className="badge-primary ml-auto">site-wide</span>
          </h3>
          <div className="flex gap-3">
            {[
              { value: 'dark', icon: Moon, label: 'Dark' },
              { value: 'light', icon: Sun, label: 'Light' },
            ].map(({ value, icon: Icon, label }) => (
              <button key={value} onClick={() => setMode(value)}
                className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all border flex flex-col items-center gap-1 ${
                  mode === value
                    ? 'border-primary-500/30 bg-primary-500/20 text-primary-300'
                    : 'border-white/10 text-white/40 hover:text-white hover:bg-white/5'
                }`}>
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
        <ThemePreviewCard mode={mode} />
      </div>
    </div>
  );
};

export default ThemeSettingsPage;
