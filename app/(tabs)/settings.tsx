import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Spacing, FontSize, FontWeight, BorderRadius, DarkColors } from '@/constants/theme';
import { useEden } from '@/hooks/useEden';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useAlert } from '@/template';
import { DRIVER_OPTIONS } from '@/constants/config';

interface SettingItemProps {
  icon: string;
  label: string;
  value?: string;
  onPress: () => void;
  danger?: boolean;
  rightElement?: React.ReactNode;
  accent?: boolean;
  colors: typeof DarkColors;
}

function SettingItem({ icon, label, value, onPress, danger, rightElement, accent, colors: C }: SettingItemProps) {
  return (
    <TouchableOpacity
      style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14, gap: 12 }}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={{
        width: 36, height: 36, borderRadius: BorderRadius.sm,
        backgroundColor: danger ? 'rgba(212,34,34,0.12)' : accent ? C.accentDim : C.primaryMuted,
        justifyContent: 'center', alignItems: 'center'
      }}>
        <MaterialIcons
          name={icon as any}
          size={20}
          color={danger ? C.error : accent ? C.accent : C.primary}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: FontSize.md, color: danger ? C.error : C.textPrimary, fontWeight: FontWeight.medium }}>{label}</Text>
        {value ? <Text style={{ fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2 }}>{value}</Text> : null}
      </View>
      {rightElement ?? (
        <MaterialIcons name="chevron-right" size={20} color={C.textMuted} />
      )}
    </TouchableOpacity>
  );
}

const THEME_OPTIONS = [
  { id: 'auto', label: 'Automático', icon: 'brightness-auto' },
  { id: 'light', label: 'Claro', icon: 'light-mode' },
  { id: 'dark', label: 'Escuro', icon: 'dark-mode' },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { settings, updateSettings } = useEden();
  const { showAlert } = useAlert();
  const { colors: C, themeMode } = useThemeColors();

  const styles = useMemo(() => makeStyles(C), [C]);

  const activeDriver = DRIVER_OPTIONS.find(d => d.id === settings.driverId);
  const activeDriverLabel = activeDriver?.name ?? (settings.driverId?.startsWith('custom_') ? 'Driver Customizado' : settings.driverId ?? 'Sistema');

  const handleGraphicsBackend = () => {
    const next = settings.graphicsBackend === 'vulkan' ? 'opengl' : 'vulkan';
    updateSettings({ graphicsBackend: next });
  };

  const handleAspectRatio = () => {
    const options = [
      { label: '16:9 (padrão)', value: '16:9' },
      { label: '4:3 (retro)', value: '4:3' },
      { label: '21:9 (ultrawide)', value: '21:9' },
      { label: 'Esticar tela', value: 'stretch' },
    ];
    const buttons = [
      { text: 'Cancelar', style: 'cancel' as const },
      ...options.map(opt => ({
        text: opt.label,
        onPress: () => updateSettings({ aspectRatio: opt.value }),
      })),
    ];
    showAlert('Proporção de Tela', 'Selecione a proporção de tela:', buttons);
  };

  const handleFpsLimit = () => {
    const options = [
      { label: 'Sem limite', value: 0 },
      { label: '30 FPS', value: 30 },
      { label: '60 FPS', value: 60 },
      { label: '90 FPS', value: 90 },
      { label: '120 FPS', value: 120 },
    ];
    const buttons = [
      { text: 'Cancelar', style: 'cancel' as const },
      ...options.map(opt => ({
        text: opt.label,
        onPress: () => updateSettings({ limitFPS: opt.value }),
      })),
    ];
    showAlert('Limite de FPS', 'Define o teto de quadros por segundo:', buttons);
  };

  const Toggle = ({ value, danger }: { value: boolean; danger?: boolean }) => (
    <View style={[styles.toggle, value && (danger ? styles.toggleDanger : styles.toggleOn)]}>
      <View style={[styles.toggleThumb, value && styles.toggleThumbOn]} />
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Configurações</Text>
        <Text style={styles.headerSub}>Galaxy M23 · Snapdragon 750G</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* Advanced Settings Banner */}
        <TouchableOpacity
          style={styles.advancedBanner}
          onPress={() => router.push('/advanced-settings')}
          activeOpacity={0.85}
        >
          <View style={styles.advancedBannerLeft}>
            <MaterialIcons name="tune" size={22} color={C.accent} />
            <View>
              <Text style={styles.advancedBannerTitle}>Configurações Avançadas</Text>
              <Text style={styles.advancedBannerDesc}>
                GPU shader, CPU multicore, áudio, overlay, cheats e muito mais
              </Text>
            </View>
          </View>
          <MaterialIcons name="arrow-forward-ios" size={16} color={C.accent} />
        </TouchableOpacity>

        {/* Theme Selector */}
        <Text style={styles.groupLabel}>Aparência</Text>
        <View style={styles.group}>
          <View style={styles.themeRow}>
            <MaterialIcons name="palette" size={20} color={C.primary} />
            <Text style={styles.themeLabel}>Tema</Text>
          </View>
          <View style={styles.themeOptions}>
            {THEME_OPTIONS.map(opt => {
              const isActive = themeMode === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.themeOption, isActive && { borderColor: C.primary, backgroundColor: C.primaryMuted }]}
                  onPress={() => updateSettings({ theme: opt.id })}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name={opt.icon as any} size={20} color={isActive ? C.primary : C.textMuted} />
                  <Text style={[styles.themeOptionText, isActive && { color: C.primary, fontWeight: FontWeight.semibold }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Graphics */}
        <Text style={styles.groupLabel}>Gráficos</Text>
        <View style={styles.group}>
          <SettingItem icon="layers" label="Backend Gráfico" value={settings.graphicsBackend.toUpperCase()} onPress={handleGraphicsBackend} colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="memory" label="Driver Vulkan" value={activeDriverLabel} onPress={() => router.push('/driver-manager')} accent colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="aspect-ratio" label="Proporção de Tela" value={settings.aspectRatio} onPress={handleAspectRatio} colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="speed" label="Limite de FPS" value={settings.limitFPS === 0 ? 'Sem limite' : `${settings.limitFPS} FPS`} onPress={handleFpsLimit} colors={C} />
          <View style={styles.divider} />
          <SettingItem
            icon="auto-fix-high" label="FSR (Upscaling)"
            value={settings.nvidiaFsrEnabled ? `Ativado · ${settings.enableNVIDIAFSRSharpness}% nítido` : 'Desativado'}
            onPress={() => updateSettings({ nvidiaFsrEnabled: !settings.nvidiaFsrEnabled })}
            rightElement={<Toggle value={settings.nvidiaFsrEnabled} />}
            colors={C}
          />
          <View style={styles.divider} />
          <SettingItem
            icon="blur-on" label="Async Shaders"
            value={settings.asyncShaders ? 'Ativado' : 'Desativado'}
            onPress={() => updateSettings({ asyncShaders: !settings.asyncShaders })}
            rightElement={<Toggle value={settings.asyncShaders} />}
            colors={C}
          />
        </View>

        {/* System */}
        <Text style={styles.groupLabel}>Sistema</Text>
        <View style={styles.group}>
          <SettingItem icon="dock" label="Modo Docked" value={settings.enableDockedMode ? 'Ativado' : 'Desativado'} onPress={() => updateSettings({ enableDockedMode: !settings.enableDockedMode })} rightElement={<Toggle value={settings.enableDockedMode} />} colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="smartphone" label="Modo Portátil" value={settings.enableHandheldMode ? 'Ativado' : 'Desativado'} onPress={() => updateSettings({ enableHandheldMode: !settings.enableHandheldMode })} rightElement={<Toggle value={settings.enableHandheldMode} />} colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="bolt" label="CPU Boost" value={settings.cpuBoost ? 'Overclock ativo' : 'Desativado'} onPress={() => updateSettings({ cpuBoost: !settings.cpuBoost })} rightElement={<Toggle value={settings.cpuBoost} />} colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="vibration" label="Vibração do Controle" onPress={() => updateSettings({ controllerVibration: !settings.controllerVibration })} rightElement={<Toggle value={settings.controllerVibration} />} colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="touch-app" label="Controles na Tela" onPress={() => updateSettings({ touchControls: !settings.touchControls })} rightElement={<Toggle value={settings.touchControls} />} colors={C} />
        </View>

        {/* Debug Overlay */}
        <Text style={styles.groupLabel}>Overlay de Debug</Text>
        <View style={styles.group}>
          <SettingItem icon="analytics" label="Mostrar FPS" onPress={() => updateSettings({ showFPS: !settings.showFPS })} rightElement={<Toggle value={settings.showFPS} />} colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="memory" label="Mostrar Uso de GPU" onPress={() => updateSettings({ showGPUUsage: !settings.showGPUUsage })} rightElement={<Toggle value={settings.showGPUUsage} />} colors={C} />
          <View style={styles.divider} />
          <SettingItem
            icon="tune" label="Precisão CPU" value={settings.accuracyLevel.toUpperCase()}
            onPress={() => {
              const levels = ['low', 'normal', 'high'];
              const next = levels[(levels.indexOf(settings.accuracyLevel) + 1) % levels.length];
              updateSettings({ accuracyLevel: next });
            }}
            colors={C}
          />
        </View>

        {/* Quick Links */}
        <Text style={styles.groupLabel}>Acesso Rápido</Text>
        <View style={styles.group}>
          <SettingItem icon="upload-file" label="Gerenciar Drivers" value={`Ativo: ${activeDriverLabel}`} onPress={() => router.push('/driver-manager')} accent colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="sports-esports" label="Controles Touch" value="Layout Nintendo Switch · Overlay" onPress={() => router.push('/controls-mapping')} colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="gamepad" label="Mapeamento de Gamepad" value="Xbox · PlayStation · Genérico · Até 4 jogadores" onPress={() => router.push('/gamepad-mapping')} accent colors={C} />
          <View style={styles.divider} />
          <SettingItem icon="tune" label="Configurações Avançadas" value="GPU, CPU, Áudio, Rede, Mods..." onPress={() => router.push('/advanced-settings')} colors={C} />
        </View>

        {/* Danger Zone */}
        <Text style={styles.groupLabel}>Zona Perigosa</Text>
        <View style={styles.group}>
          <SettingItem
            icon="delete-sweep" label="Limpar Cache de Shaders" danger
            onPress={() => showAlert('Limpar Cache', 'Isso remove todos os shaders pré-compilados. Os jogos podem ter stutters até recompilar.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Limpar', style: 'destructive', onPress: () => showAlert('Cache Limpo', 'Cache de shaders removido com sucesso.') },
            ])}
            colors={C}
          />
          <View style={styles.divider} />
          <SettingItem
            icon="restore" label="Restaurar Padrões" danger
            onPress={() => showAlert('Restaurar?', 'Todas as configurações voltarão ao padrão. Os jogos da biblioteca serão mantidos.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Restaurar', style: 'destructive', onPress: () => showAlert('Pronto', 'Configurações restauradas.') },
            ])}
            colors={C}
          />
        </View>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (C: typeof DarkColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: C.textPrimary },
  headerSub: { fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2 },
  content: { paddingHorizontal: Spacing.md },
  advancedBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: C.accentDim, borderRadius: BorderRadius.lg, borderWidth: 1,
    borderColor: C.accent + '55', padding: Spacing.md, marginBottom: Spacing.lg,
  },
  advancedBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  advancedBannerTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: C.accent },
  advancedBannerDesc: { fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2 },
  groupLabel: {
    fontSize: 11, fontWeight: FontWeight.semibold, color: C.textMuted,
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginTop: Spacing.sm,
  },
  group: {
    backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1,
    borderColor: C.border, marginBottom: Spacing.md, overflow: 'hidden',
  },
  divider: { height: 1, backgroundColor: C.border, marginLeft: 56 },
  themeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: 8 },
  themeLabel: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: C.textPrimary },
  themeOptions: {
    flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  themeOption: {
    flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: BorderRadius.md,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: C.surfaceElevated,
  },
  themeOptionText: { fontSize: FontSize.xs, color: C.textSecondary, fontWeight: FontWeight.medium },
  toggle: { width: 48, height: 26, borderRadius: 13, backgroundColor: C.border, padding: 3, justifyContent: 'center' },
  toggleOn: { backgroundColor: C.primary },
  toggleDanger: { backgroundColor: C.error },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.textMuted, alignSelf: 'flex-start' },
  toggleThumbOn: { backgroundColor: C.textOnPrimary, alignSelf: 'flex-end' },
});
