/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0F14",
        ink2: "#111821",
        ink3: "#1B2430",
        line: "#E3E8EF",
        line2: "#EDF1F6",
        surface: "#F4F7FA",
        mist: "#E8EEF5",
        muted: "#64748B",
        accent: {
          DEFAULT: "#0EA5B7",
          dark: "#0B7F8E",
          soft: "#E6F7FA",
        },
        brand: {
          DEFAULT: "#E11D2E",
          dark: "#B0121F",
          deep: "#6E0913",
          soft: "#FDECEE",
        },
        up: "#0E9F6E",
        down: "#E11D2E",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "16px",
        "2xl": "22px",
        "3xl": "28px",
        "4xl": "36px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,15,20,.04), 0 14px 34px -22px rgba(11,15,20,.30)",
        glass: "0 24px 60px -32px rgba(15,32,52,.45), inset 0 1px 0 rgba(255,255,255,.7)",
        lift: "0 28px 70px -30px rgba(15,32,52,.45)",
        pill: "0 1px 2px rgba(11,15,20,.06), 0 6px 18px -10px rgba(11,15,20,.30)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulseDot: {
          "0%,100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: ".35", transform: "scale(.8)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        marquee: "marquee 56s linear infinite",
        fadeUp: "fadeUp .5s ease-out both",
        pulseDot: "pulseDot 2s ease-in-out infinite",
        float: "float 7s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
