/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#2563EB',      // Primary Blue
          bg: '#F8FAFC',           // Background
          card: '#FFFFFF',         // Cards
          text: {
            primary: '#1E293B',    // Primary Text (slate-800)
            secondary: '#64748B',  // Secondary Text (slate-500)
          },
          border: '#E2E8F0',       // Borders (slate-200)
          success: '#22C55E',      // Success / Available (green)
          warning: '#F59E0B',      // Warning / Pending (amber)
          danger: '#EF4444',       // Danger / Lost (red)
          neutral: '#94A3B8',      // Neutral / Disposed (slate)
          allocated: '#3B82F6',    // Allocated (blue)
          reserved: '#7C3AED',     // Reserved (purple)
          maintenance: '#F97316',  // Maintenance (orange)
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'enterprise': '12px',      // Enterprise rounded borders 12px
      }
    },
  },
  plugins: [],
}
