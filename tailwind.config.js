/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Padrão visual SNCT Flow (identidade IFMA).
      colors: {
        page: '#F3F6F3',
        surface: '#FFFFFF',
        corridor: '#DCE6DF',
        block: { DEFAULT: '#F9FBF9', line: '#CFDAD2' },
        line: { DEFAULT: '#DCE3DE', strong: '#C9D1CB', soft: '#E3E9E5' },
        ink: { DEFAULT: '#142018', 2: '#4A5A4F', 3: '#5B6B60' },
        brand: {
          DEFAULT: '#1F7A33',
          dark: '#145322',
          ifma: '#32A041',
          light: '#E6F4E8',
          tint: '#F4FAF5',
          tintLine: '#B9D9BF',
        },
        ifmared: { DEFAULT: '#C8191E', light: '#FCE8E8', line: '#F1B9BA', text: '#8E1014' },
        filling: { DEFAULT: '#F5B400', ink: '#2A1F00', light: '#FFF3CC', text: '#8A6100' },
        closed: { DEFAULT: '#DDE3DF', alt: '#EEF2EF', ink: '#3D4A41', text: '#5B6B60' },
      },
      fontFamily: {
        sans: ['"Open Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        button: '10px',
        room: '12px',
        card: '14px',
        panel: '16px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 32, 24, 0.06)',
        filter: '0 0 0 2px #1F7A33',
      },
    },
  },
  plugins: [],
}
