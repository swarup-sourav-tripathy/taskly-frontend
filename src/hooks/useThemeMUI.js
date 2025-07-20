import { useTheme } from "@/components/theme-provider";
import { createTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";

function useThemeMUI() {
  const { theme } = useTheme(); // 'light' | 'dark' | 'system'
  const [resolvedMode, setResolvedMode] = useState("light");

  useEffect(() => {
    if (theme === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setResolvedMode(prefersDark ? "dark" : "light");
    } else {
      setResolvedMode(theme);
    }
  }, [theme]);

  const muiTheme = createTheme({
    palette: {
      mode: resolvedMode,
      ...(resolvedMode === "dark"
        ? {
            background: {
              default: "#121212",
              paper: "#1d1d1d",
            },
            text: {
              primary: "#ffffff",
            },
          }
        : {
            background: {
              default: "#f5f5f5",
              paper: "#ffffff",
            },
            text: {
              primary: "#000000",
            },
          }),
    },
  });

  return muiTheme;
}

export default useThemeMUI;
