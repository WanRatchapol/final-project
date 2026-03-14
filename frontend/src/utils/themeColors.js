/**
 * Function 1.3: Color palettes for dynamic primary color
 *
 * Each palette maps to a Tailwind color scale (50–950).
 * Values are space-separated RGB for use with Tailwind CSS variable pattern:
 *   rgb(var(--primary-500) / <alpha-value>)
 *
 * When user picks a color in ThemeSettingsPage, the corresponding palette
 * is applied to :root CSS variables, and the ENTIRE site updates instantly.
 */

const PALETTES = {
  // Sky (default) — #0ea5e9
  '#0ea5e9': {
    name: 'Sky',
    primary: {
      50: '240 249 255', 100: '224 242 254', 200: '186 230 253',
      300: '125 211 252', 400: '56 189 248', 500: '14 165 233',
      600: '2 132 199', 700: '3 105 161', 800: '7 89 133',
      900: '12 74 110', 950: '8 47 73',
    },
    accent: {
      400: '129 140 248', 500: '99 102 241', 600: '79 70 229',
    },
  },
  // Indigo — #6366f1
  '#6366f1': {
    name: 'Indigo',
    primary: {
      50: '238 242 255', 100: '224 231 255', 200: '199 210 254',
      300: '165 180 252', 400: '129 140 248', 500: '99 102 241',
      600: '79 70 229', 700: '67 56 202', 800: '55 48 163',
      900: '49 46 129', 950: '30 27 75',
    },
    accent: {
      400: '167 139 250', 500: '139 92 246', 600: '124 58 237',
    },
  },
  // Green — #22c55e
  '#22c55e': {
    name: 'Green',
    primary: {
      50: '240 253 244', 100: '220 252 231', 200: '187 247 208',
      300: '134 239 172', 400: '74 222 128', 500: '34 197 94',
      600: '22 163 74', 700: '21 128 61', 800: '22 101 52',
      900: '20 83 45', 950: '5 46 22',
    },
    accent: {
      400: '45 212 191', 500: '20 184 166', 600: '13 148 136',
    },
  },
  // Amber — #f59e0b
  '#f59e0b': {
    name: 'Amber',
    primary: {
      50: '255 251 235', 100: '254 243 199', 200: '253 230 138',
      300: '252 211 77', 400: '251 191 36', 500: '245 158 11',
      600: '217 119 6', 700: '180 83 9', 800: '146 64 14',
      900: '120 53 15', 950: '69 26 3',
    },
    accent: {
      400: '251 146 60', 500: '249 115 22', 600: '234 88 12',
    },
  },
  // Red — #ef4444
  '#ef4444': {
    name: 'Red',
    primary: {
      50: '254 242 242', 100: '254 226 226', 200: '254 202 202',
      300: '252 165 165', 400: '248 113 113', 500: '239 68 68',
      600: '220 38 38', 700: '185 28 28', 800: '153 27 27',
      900: '127 29 29', 950: '69 10 10',
    },
    accent: {
      400: '251 113 133', 500: '244 63 94', 600: '225 29 72',
    },
  },
  // Pink — #ec4899
  '#ec4899': {
    name: 'Pink',
    primary: {
      50: '253 242 248', 100: '252 231 243', 200: '251 207 232',
      300: '249 168 212', 400: '244 114 182', 500: '236 72 153',
      600: '219 39 119', 700: '190 24 93', 800: '157 23 77',
      900: '131 24 67', 950: '80 7 36',
    },
    accent: {
      400: '232 121 249', 500: '217 70 239', 600: '192 38 211',
    },
  },
  // Violet — #8b5cf6
  '#8b5cf6': {
    name: 'Violet',
    primary: {
      50: '245 243 255', 100: '237 233 254', 200: '221 214 254',
      300: '196 181 253', 400: '167 139 250', 500: '139 92 246',
      600: '124 58 237', 700: '109 40 217', 800: '91 33 182',
      900: '76 29 149', 950: '46 16 101',
    },
    accent: {
      400: '192 132 252', 500: '168 85 247', 600: '147 51 234',
    },
  },
  // Teal — #14b8a6
  '#14b8a6': {
    name: 'Teal',
    primary: {
      50: '240 253 250', 100: '204 251 241', 200: '153 246 228',
      300: '94 234 212', 400: '45 212 191', 500: '20 184 166',
      600: '13 148 136', 700: '15 118 110', 800: '17 94 89',
      900: '19 78 74', 950: '4 47 46',
    },
    accent: {
      400: '34 211 238', 500: '6 182 212', 600: '8 145 178',
    },
  },
};

/**
 * Apply a color palette to the document root as CSS custom properties.
 * This makes every Tailwind `primary-*` and `accent-*` class update site-wide.
 *
 * @param {string} hex - The selected primary color hex (e.g., '#0ea5e9')
 */
export const applyColorPalette = (hex) => {
  const palette = PALETTES[hex];
  if (!palette) {
    console.warn('[Theme] No palette found for', hex);
    return;
  }

  const root = document.documentElement;

  // Set primary shades
  Object.entries(palette.primary).forEach(([shade, rgb]) => {
    root.style.setProperty(`--color-primary-${shade}`, rgb);
  });

  // Set accent shades
  Object.entries(palette.accent).forEach(([shade, rgb]) => {
    root.style.setProperty(`--color-accent-${shade}`, rgb);
  });

  console.log('[Theme] Applied palette:', palette.name, hex);
};

export const COLOR_OPTIONS = Object.entries(PALETTES).map(([hex, { name }]) => ({
  hex,
  name,
}));

export default PALETTES;
