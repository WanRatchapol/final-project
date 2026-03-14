import { useState } from 'react';
import { Sun, Moon, Palette, Monitor } from 'lucide-react';
import { useUIStore } from '../../store/tripStore';
import { COLOR_OPTIONS, applyColorPalette } from '../../utils/themeColors';

/**
 * Function 1.3: The Git Branching Multi-Theme Dashboard
 *
 * Demonstrates:
 *  - Dynamic primary color picker that changes the ENTIRE site
 *  - Dark/Light mode toggle (preview-scoped, shows Props Drilling concept)
 *  - Primary color stored in Zustand (useUIStore) and persisted to localStorage
 *  - When color changes → CSS variables update → all Tailwind primary-* classes update site-wide
 *  - ThemePreviewCard receives config via Props (Props Drilling)
 *
 * Git Requirement:
 *  - Branch A (feature/dark-mode):  feat: add dark mode toggle
 *  - Branch B (feature/color-picker): feat: add dynamic primary color picker
 *  - Merge with conflict resolution in ThemeSettingsPage
 */

/**
 * Function 1.3: ThemePreviewCard — receives theme config via Props (Props Drilling)
 * Renders a live preview that updates when mode or color changes.
 */
const ThemePreviewCard = ({ mode, primaryColor }) => {
  const isDark = mode === 'dark';
  const bg      = isDark ? '#0f172a' : '#f8fafc';
  const cardBg  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const border  = isDark ? 'rgba(255,255,255,0.1)'  : 'rgba(0,0,0,0.08)';
  const text    = isDark ? '#ffffff' : '#0f172a';
  const textSub = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(15,23,42,0.6)';
  const textMut = isDark ? 'rgba(255,255,255,0.3)' : 'rgba(15,23,42,0.35)';

  return (
    <div
      className="rounded-2xl border p-6 transition-all duration-500"
      style={{ backgroundColor: bg, borderColor: border }}
    >
      <div className="flex items-center gap-2 mb-6">
        <Monitor className="w-4 h-4" style={{ color: primaryColor }} />
        <h3 className="text-base font-semibold" style={{ color: text }}>
          Live Preview
        </h3>
      </div>

      {/* Sample trip card */}
      <div
        className="rounded-xl border p-5 mb-4 transition-all duration-500"
        style={{ backgroundColor: cardBg, borderColor: border }}
      >
        <h4 className="font-semibold mb-2" style={{ color: text }}>Sample Trip Card</h4>
        <p className="text-sm mb-3" style={{ color: textSub }}>Tokyo, Japan — 5 days</p>
        <div className="flex gap-2">
          <span
            className="text-xs px-3 py-1 rounded-full font-medium"
            style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
          >
            Active
          </span>
          <span
            className="text-xs px-3 py-1 rounded-full"
            style={{ backgroundColor: cardBg, color: textMut, border: `1px solid ${border}` }}
          >
            3 members
          </span>
        </div>
      </div>

      {/* Sample button */}
      <button
        className="w-full py-3 rounded-xl text-white text-sm font-semibold transition-all"
        style={{ backgroundColor: primaryColor }}
      >
        Sample Action Button
      </button>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mt-4">
        {[{ l: 'Trips', v: '12' }, { l: 'Expenses', v: '48' }, { l: 'Members', v: '6' }].map((s) => (
          <div
            key={s.l}
            className="rounded-lg p-3 text-center transition-all duration-500"
            style={{ backgroundColor: cardBg, border: `1px solid ${border}` }}
          >
            <p className="text-lg font-bold" style={{ color: primaryColor }}>{s.v}</p>
            <p className="text-xs" style={{ color: textMut }}>{s.l}</p>
          </div>
        ))}
      </div>

      <p className="text-xs mt-4 text-center" style={{ color: textMut }}>
        Mode: {mode} · Color: {primaryColor}
      </p>
    </div>
  );
};

/**
 * Function 1.3: ThemeSettingsPage — the Multi-Theme Dashboard
 *
 * Both mode and color are stored globally (Zustand useUIStore) and change the ENTIRE site.
 * ThemePreviewCard still receives config via Props (Props Drilling for checklist).
 */
const ThemeSettingsPage = () => {
  // Feature A (feature/dark-mode branch): dark/light mode — GLOBAL via Zustand store
  const mode = useUIStore((s) => s.theme);
  const setMode = useUIStore((s) => s.setTheme);

  // Feature B (feature/color-picker branch): primary color — GLOBAL via Zustand store
  const primaryColor = useUIStore((s) => s.primaryColor);
  const setPrimaryColor = useUIStore((s) => s.setPrimaryColor);

  const isDark = mode === 'dark';

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Theme Settings</h1>
        <p className="text-white/40 text-sm mt-1">
          Function 1.3 — Change the primary color of the entire site
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Controls Panel ── */}
        <div className="space-y-6">
          {/* Dark / Light Toggle (feature/dark-mode) — CHANGES ENTIRE SITE */}
          <div className="glass-card p-6">
            <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              Display Mode
              <span className="badge-primary ml-auto">site-wide</span>
            </h3>
            <div className="flex gap-3">
              {[
                { value: 'dark',  icon: Moon, label: 'Dark' },
                { value: 'light', icon: Sun,  label: 'Light' },
              ].map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  onClick={() => setMode(value)}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all border flex flex-col items-center gap-1 ${
                    mode === value
                      ? 'border-primary-500/30 bg-primary-500/20 text-primary-300'
                      : 'border-white/10 text-white/40 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker (feature/color-picker) — CHANGES ENTIRE SITE */}
          <div className="glass-card p-6">
            <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Primary Color
              <span className="badge-primary ml-auto">site-wide</span>
            </h3>
            <div className="flex flex-wrap gap-3">
              {COLOR_OPTIONS.map(({ hex, name }) => (
                <button
                  key={hex}
                  onClick={() => { setPrimaryColor(hex); applyColorPalette(hex); }}
                  className="w-10 h-10 rounded-xl transition-all hover:scale-110"
                  style={{
                    backgroundColor: hex,
                    boxShadow: primaryColor === hex
                      ? `0 0 0 3px ${hex}40, 0 0 0 5px rgba(255,255,255,0.1)`
                      : 'none',
                    transform: primaryColor === hex ? 'scale(1.15)' : 'scale(1)',
                  }}
                  title={`${name} (${hex})`}
                />
              ))}
            </div>
            <p className="text-white/30 text-xs mt-3">
              Selected: {COLOR_OPTIONS.find((c) => c.hex === primaryColor)?.name || primaryColor}
              {' '} — changes buttons, badges, sidebar, and all accent colors across the entire app.
            </p>
          </div>

          {/* Config summary */}
          <div className="glass-card p-4">
            <h4 className="text-xs text-white/40 uppercase tracking-wider mb-2">Current Config (merged state)</h4>
            <pre className="text-xs text-white/60 font-mono bg-white/5 rounded-lg p-3 overflow-auto">
{JSON.stringify({ mode, primaryColor, scope: 'both → site-wide' }, null, 2)}
            </pre>
          </div>
        </div>

        {/* ── Live Preview — receives config via Props (Props Drilling) ── */}
        <ThemePreviewCard mode={mode} primaryColor={primaryColor} />
      </div>
    </div>
  );
};

export default ThemeSettingsPage;
