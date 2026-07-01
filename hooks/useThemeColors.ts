import { useContext } from 'react';
import { useColorScheme } from 'react-native';
import { EdenContext } from '@/contexts/EdenContext';
import { DarkColors, LightColors } from '@/constants/theme';

export function useThemeColors() {
  const context = useContext(EdenContext);
  const systemScheme = useColorScheme();
  const themeMode = context?.settings?.theme ?? 'light';

  const isDark =
    themeMode === 'dark' ||
    (themeMode === 'auto' && systemScheme === 'dark');

  return {
    colors: isDark ? DarkColors : LightColors,
    isDark,
    themeMode,
  };
}
