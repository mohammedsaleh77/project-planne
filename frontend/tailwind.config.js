/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // تأكد أن هذه الكلمة مكتوبة 'class' وليس شيئاً آخر
  theme: {
    extend: {
      borderRadius: {
        '4xl': '2.5rem',
      }
    },
  },
  plugins: [],
}