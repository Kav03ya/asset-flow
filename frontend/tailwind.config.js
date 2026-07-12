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
          primary: {
            DEFAULT: '#1E3A5F',     // Primary Navy Blue
            dark: '#0F172A',        // Dark Slate Navy
            light: '#345D8C',       // Medium Steel Blue
            bgLight: '#DCEAF8',     // Light Ice Blue
            bgSoft: '#F5F9FD',      // Soft Blue Tint
          },
          secondary: {
            DEFAULT: '#64748B',     // Secondary Steel Gray
            dark: '#334155',        // Dark Charcoal
            medium: '#94A3B8',      // Slate Gray
            light: '#CBD5E1',       // Light border gray
            bg: '#F8FAFC',          // Soft Gray Page Background
          },
          accent: '#10B981',        // Success Green Accent
          bg: '#F8FAFC',            // Page background
          card: '#FFFFFF',          // Card background
          border: '#E2E8F0',        // Border gray
          
          // Exact Status Colors
          success: '#10B981',       // Success / Available
          warning: '#F59E0B',       // Warning / Maintenance / Pending
          danger: '#EF4444',        // Error / Danger / Lost
          
          // Role & lifecycle semantic states mapped strictly to palette
          allocated: '#345D8C',     // Allocated -> steel blue (primary shade)
          reserved: '#1E3A5F',      // Reserved -> navy blue (primary)
          maintenance: '#F59E0B',   // Maintenance -> orange warning status
          neutral: '#94A3B8',       // Neutral / Disposed -> gray (secondary shade)
          
          text: {
            primary: '#0F172A',     // Primary Text (dark navy)
            secondary: '#64748B',   // Secondary Text (slate gray)
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'enterprise': '10px',       // Standard enterprise controls rounded corners 10px
        'card': '12px',             // Cards / Modals rounded corners 12px
      },
      boxShadow: {
        'soft': '0 2px 8px -1px rgba(0, 0, 0, 0.05), 0 1px 3px -1px rgba(0, 0, 0, 0.03)',
        'medium': '0 4px 12px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.03)',
      }
    },
  },
  plugins: [],
}

