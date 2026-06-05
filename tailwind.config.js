/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3b82f6', // blue-500
          dark: '#2563eb', // blue-600
        },
        background: {
          light: '#f8fafc', // slate-50
          dark: '#0f172a', // slate-900
        },
        surface: {
          light: '#ffffff',
          dark: '#1e293b', // slate-800
        },
        text: {
          light: '#334155', // slate-700
          dark: '#e2e8f0', // slate-200
        }
      }
    },
  },
  plugins: [],
}
