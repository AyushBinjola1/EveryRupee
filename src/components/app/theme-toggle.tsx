import { MoonStar, SunMedium } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/providers/theme-provider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div
      className="inline-flex items-center gap-3 rounded-full border border-border/60 bg-card/90 px-3.5 py-2 shadow-sm backdrop-blur-xl"
      title="Theme"
    >
      <SunMedium className="h-4 w-4 text-amber-500" aria-hidden />
      <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
      <MoonStar className="h-4 w-4 text-primary" aria-hidden />
    </div>
  );
}
