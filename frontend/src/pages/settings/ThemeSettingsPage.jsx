import { Palette, Monitor } from 'lucide-react';
import { useUIStore } from '../../store/tripStore';
import { COLOR_OPTIONS, applyColorPalette } from '../../utils/themeColors';

/**
 * Function 1.3 — Feature B: Dynamic Primary Color Picker
 * Uses Zustand global state + CSS variables to change colors site-wide.
 */
const ThemePreviewCard = ({ primaryColor }) => {
  const cardBg = 'rgba(255,255,255,0.06)';
  const border = 'rgba(255,255,255,0.1)';

  return (
    <div className="rounded-2xl border p-6 transition-all duration-500"
      style={{ borderColor: border }}>
      <div className="flex items-center gap-2 mb-6">
        <Monitor className="w-4 h-4" style={{ color: primaryColor }} />
        <h3 className="text-base font-semibold text-white">Live Preview</h3>
      </div>
      <div className="rounded-xl border p-5 mb-4"
        style={{ backgroundColor: cardBg, borderColor: border }}>
        <h4 className="font-semibold text-white mb-2">Sample Trip Card</h4>
        <p className="text-sm text-white/60">Tokyo, Japan — 5 days</p>
        <span className="text-xs px-3 py-1 rounded-full mt-2 inline-block"
          style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}>
          Active
        </span>
      </div>
      <button className="w-full py-3 rounded-xl text-white text-sm font-semibold transition-all"
        style={{ backgroundColor: primaryColor }}>
        Sample Action Button
      </button>
      <p className="text-xs text-center text-white/30 mt-4">Color: {primaryColor}</p>
    </div>
  );
};

const ThemeSettingsPage = () => {
  const primaryColor = useUIStore((s) => s.primaryColor);
  const setPrimaryColor = useUIStore((s) => s.setPrimaryColor);

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Theme Settings</h1>
        <p className="text-white/40 text-sm mt-1">Function 1.3 — Dynamic primary color picker</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Primary Color
            <span className="badge-primary ml-auto">site-wide</span>
          </h3>
          <div className="flex flex-wrap gap-3">
            {COLOR_OPTIONS.map(({ hex, name }) => (
              <button key={hex} onClick={() => { setPrimaryColor(hex); applyColorPalette(hex); }}
                className="w-10 h-10 rounded-xl transition-all hover:scale-110"
                style={{
                  backgroundColor: hex,
                  boxShadow: primaryColor === hex ? `0 0 0 3px ${hex}40, 0 0 0 5px rgba(255,255,255,0.1)` : 'none',
                  transform: primaryColor === hex ? 'scale(1.15)' : 'scale(1)',
                }}
                title={`${name} (${hex})`} />
            ))}
          </div>
          <p className="text-white/30 text-xs mt-3">
            Selected: {COLOR_OPTIONS.find((c) => c.hex === primaryColor)?.name || primaryColor}
          </p>
        </div>
        <ThemePreviewCard primaryColor={primaryColor} />
      </div>
    </div>
  );
};

export default ThemeSettingsPage;
