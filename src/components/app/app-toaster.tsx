import { Toaster } from "sonner";

import { useTheme } from "@/providers/theme-provider";

export function AppToaster() {
  const { theme } = useTheme();

  return (
    <Toaster
      closeButton
      position="top-right"
      richColors
      theme={theme}
      toastOptions={{
        className: "font-medium",
      }}
    />
  );
}
