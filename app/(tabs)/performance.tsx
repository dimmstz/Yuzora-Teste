import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Spacing, FontSize, FontWeight, BorderRadius, DarkColors } from '@/constants/theme';
import { useEden } from '@/hooks/useEden';
import { useThemeColors } from '@/hooks/useThemeColors';
import { PERFORMANCE_PROFILES, RESOLUTION_OPTIONS, ANTI_ALIASING_OPTIONS } from '@/constants/config';
import { useAlert } from '@/template';

export default function PerformanceScreen() {
  const insets = useSafeAreaInsets();
  const { settings, activeProfile, applyProfile, updateSettings } = useEden();
  const { showAlert } = useAlert();
  const { colors: C } = useThemeColors();
  const [isApplying, setIsApplying] = useState(false);

  const styles = useMemo(() => makeStyles(C), [C]);

  const handleApplyProfile = async (profileId: string) => {
    setIsApplying(true);
    await applyProfile(profileId);
    setTimeout(() => setIsApplying(false), 600);
    const name = PERFORMANCE_PROFILES.find(p => p.id === profileId)?.name ?? '';
    showAlert('Perfil Aplicado', `Perfil "${name}" ativado com sucesso.`);
  };

  const handleExportConfig = () => {
    showAlert('Exportar Configuração', 'Arquivo de configuração gerado em /sdcard/yuzora/config/qt-config.ini compatível com o Eden Emulator.', [{ text: 'OK' }]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Desempenho</Text>
        <Text style={styles.headerSub}>Galaxy M23 · Snapdragon 750G · Adreno 619</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* Device Stats Bar */}
        <View style={styles.statsRow}>
          {[
            { icon: 'developer-board', value: '750G', label: 'CPU', color: C.primary },
            { icon: 'memory', value: '619', label: 'GPU', color: C.accent },
            { icon: 'storage', value: '6 GB', label: 'RAM', color: C.warning },
            { icon: 'layers', value: 'Vulkan', label: 'API', color: C.success },
          ].map((stat, i) => (
            <React.Fragment key={stat.label}>
              {i > 0 && <View style={styles.statDivider} />}
              <View style={styles.statItem}>
                <MaterialIcons name={stat.icon as any} size={20} color={stat.color} />
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        {/* Performance Profiles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Perfil de Desempenho</Text>
          <View style={styles.profileGrid}>
            {PERFORMANCE_PROFILES.map(profile => {
              const isActive = activeProfile === profile.id;
              return (
                <TouchableOpacity
                  key={profile.id}
                  style={[styles.profileCard, isActive && { borderColor: profile.color, backgroundColor: profile.color + '15' }]}
                  onPress={() => handleApplyProfile(profile.id)}
                  activeOpacity={0.8}
                >
                  {isActive && <View style={[styles.activeIndicator, { backgroundColor: profile.color }]} />}
                  <MaterialIcons name={profile.icon as any} size={28} color={isActive ? profile.color : C.textMuted} />
                  <Text style={[styles.profileName, isActive && { color: profile.color }]}>{profile.name}</Text>
                  <Text style={styles.profileDesc} numberOfLines={2}>{profile.description}</Text>
                  <View style={styles.profileBadges}>
                    <View style={styles.badge}><Text style={styles.badgeText}>{profile.settings.resolution}</Text></View>
                    <View style={styles.badge}><Text style={styles.badgeText}>{profile.settings.limitFPS === 0 ? 'Sem cap' : `${profile.settings.limitFPS}fps`}</Text></View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Resolution */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resolução de Tela</Text>
          <View style={styles.resolutionList}>
            {RESOLUTION_OPTIONS.map((res, i) => {
              const isActive = settings.resolution === res.value;
              return (
                <TouchableOpacity
                  key={res.value}
                  style={[styles.resOption, isActive && { backgroundColor: C.primaryMuted }, i === RESOLUTION_OPTIONS.length - 1 && { borderBottomWidth: 0 }]}
                  onPress={() => updateSettings({ resolution: res.value })}
                  activeOpacity={0.8}
                >
                  <View style={styles.resLeft}>
                    <View style={[styles.resRadio, isActive && { borderColor: C.primary }]}>
                      {isActive && <View style={[styles.resRadioDot, { backgroundColor: C.primary }]} />}
                    </View>
                    <View>
                      <Text style={[styles.resLabel, isActive && { color: C.primary }]}>{res.label}</Text>
                      <Text style={styles.resDesc}>{res.description}</Text>
                    </View>
                  </View>
                  <Text style={styles.resDimension}>{res.width}×{res.height}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Graphics Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configurações Gráficas</Text>

          <View style={styles.settingBlock}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
              <Text style={styles.settingLabel}>Anti-Aliasing</Text>
              <Text style={[styles.settingLabel, { color: C.primary }]}>{settings.antiAliasing.toUpperCase()}</Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {ANTI_ALIASING_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.smallChip, settings.antiAliasing === opt.value && { backgroundColor: C.primaryMuted, borderColor: C.primary }]}
                  onPress={() => updateSettings({ antiAliasing: opt.value })}
                >
                  <Text style={[{ fontSize: FontSize.sm, color: C.textSecondary }, settings.antiAliasing === opt.value && { color: C.primary, fontWeight: FontWeight.semibold }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {[
            { label: 'FSR (Upscaling)', desc: 'FidelityFX Super Resolution — melhora qualidade visual', key: 'nvidiaFsrEnabled' as const },
            { label: 'Async Shader Compilation', desc: 'Compila shaders em background — reduz stutters', key: 'asyncShaders' as const },
            { label: 'CPU Boost', desc: 'Overclock de CPU — maior FPS, mais calor e consumo', key: 'cpuBoost' as const },
            { label: 'Mostrar FPS', desc: 'Exibe contador de frames na tela durante o jogo', key: 'showFPS' as const },
          ].map((item, i) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.toggleRow, i === 3 && { borderBottomWidth: 0 }]}
              onPress={() => updateSettings({ [item.key]: !settings[item.key] })}
              activeOpacity={0.8}
            >
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>{item.label}</Text>
                <Text style={styles.toggleDesc}>{item.desc}</Text>
              </View>
              <View style={[styles.toggle, settings[item.key] && styles.toggleOn]}>
                <View style={[styles.toggleThumb, settings[item.key] && styles.toggleThumbOn]} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.exportBtn} onPress={handleExportConfig}>
          <MaterialIcons name="file-download" size={20} color={C.textOnPrimary} />
          <Text style={styles.exportBtnText}>Exportar Configuração Eden</Text>
        </TouchableOpacity>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (C: typeof DarkColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: C.textPrimary },
  headerSub: { fontSize: FontSize.sm, color: C.textSecondary, marginTop: 2 },
  content: { paddingHorizontal: Spacing.md },
  statsRow: {
    flexDirection: 'row', backgroundColor: C.surfaceElevated, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: C.border, padding: Spacing.md, marginBottom: Spacing.lg, alignItems: 'center',
  },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: C.textPrimary },
  statLabel: { fontSize: 10, color: C.textMuted },
  statDivider: { width: 1, height: 40, backgroundColor: C.border },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { fontSize: 12, fontWeight: FontWeight.semibold, color: C.textSecondary, marginBottom: Spacing.sm, textTransform: 'uppercase', letterSpacing: 0.8 },
  profileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  profileCard: {
    width: '48%', backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1.5,
    borderColor: C.border, padding: Spacing.md, gap: 6, overflow: 'hidden',
  },
  activeIndicator: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  profileName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: C.textPrimary },
  profileDesc: { fontSize: FontSize.xs, color: C.textSecondary, lineHeight: 16 },
  profileBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, backgroundColor: C.surfaceElevated, borderRadius: BorderRadius.full },
  badgeText: { fontSize: 10, color: C.textSecondary, fontWeight: FontWeight.medium },
  resolutionList: { backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  resOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: C.border },
  resLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  resRadio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: C.border, justifyContent: 'center', alignItems: 'center' },
  resRadioDot: { width: 10, height: 10, borderRadius: 5 },
  resLabel: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: C.textPrimary },
  resDesc: { fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2 },
  resDimension: { fontSize: FontSize.sm, color: C.textMuted, fontWeight: FontWeight.medium },
  settingBlock: { backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: C.border, padding: Spacing.md, marginBottom: Spacing.sm },
  settingLabel: { fontSize: FontSize.md, color: C.textPrimary, fontWeight: FontWeight.medium },
  smallChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: BorderRadius.full, backgroundColor: C.surfaceElevated, borderWidth: 1, borderColor: C.border },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: C.border, padding: Spacing.md, marginBottom: Spacing.sm },
  toggleInfo: { flex: 1, marginRight: Spacing.md },
  toggleLabel: { fontSize: FontSize.md, color: C.textPrimary, fontWeight: FontWeight.medium },
  toggleDesc: { fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2, lineHeight: 16 },
  toggle: { width: 48, height: 26, borderRadius: 13, backgroundColor: C.border, padding: 3, justifyContent: 'center' },
  toggleOn: { backgroundColor: C.primary },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.textMuted, alignSelf: 'flex-start' },
  toggleThumbOn: { backgroundColor: C.textOnPrimary, alignSelf: 'flex-end' },
  exportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: C.primary, borderRadius: BorderRadius.lg, paddingVertical: 14, gap: Spacing.sm, marginBottom: Spacing.md },
  exportBtnText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: C.textOnPrimary },
});
