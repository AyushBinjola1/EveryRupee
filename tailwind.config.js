var config = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        container: {
            center: true,
            padding: "1.25rem",
            screens: {
                "2xl": "1320px",
            },
        },
        extend: {
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
                mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
            },
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                success: "hsl(var(--success))",
                warning: "hsl(var(--warning))",
                chart: {
                    1: "hsl(var(--chart-1))",
                    2: "hsl(var(--chart-2))",
                    3: "hsl(var(--chart-3))",
                    4: "hsl(var(--chart-4))",
                    5: "hsl(var(--chart-5))",
                },
            },
            borderRadius: {
                xl: "calc(var(--radius) + 4px)",
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            boxShadow: {
                ambient: "0 16px 48px rgba(15, 23, 42, 0.14)",
                "fintech-sm": "0 2px 8px -2px hsl(222 47% 11% / 0.08), 0 8px 24px -4px hsl(222 47% 11% / 0.1)",
                glow: "0 0 40px -8px hsl(var(--primary) / 0.45)",
            },
            backgroundImage: {
                "hero-grid":
                    "radial-gradient(circle at top left, rgba(255,255,255,0.08), transparent 30%), linear-gradient(120deg, rgba(255,255,255,0.06), transparent 40%)",
                "fintech-mesh":
                    "radial-gradient(ellipse 80% 60% at 20% 10%, hsl(var(--primary) / 0.12), transparent 50%), radial-gradient(ellipse 60% 50% at 90% 80%, hsl(262 83% 58% / 0.1), transparent 50%)",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
};
export default config;
