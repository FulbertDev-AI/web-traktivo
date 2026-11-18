import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "bg-light": "var(--bg-light)",
        "text-light": "var(--text-light)",
        "bg-dark": "var(--bg-dark)",
        "text-dark": "var(--text-dark)",
      },
    },
  },
  plugins: [],
};

export default config;
