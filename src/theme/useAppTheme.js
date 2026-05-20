import { useColorScheme } from "react-native";
import { useTaskStore } from "../store/useTaskStore";
import { lightColors, darkColors } from "./tokens";

export function useAppTheme() {
  const themeMode = useTaskStore((state) => state.themeMode);
  const systemColorScheme = useColorScheme();

  const isDark = themeMode === "system" ? systemColorScheme === "dark" : themeMode === "dark";
  const colors = isDark ? darkColors : lightColors;

  return { colors, isDark };
}
