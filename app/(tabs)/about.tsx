import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Spacing, FontSize, FontWeight, BorderRadius, DarkColors } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useAlert } from '@/template';

const LINKS = [
  { icon: 'code', label: 'Repositório Eden (Git)', url: 'https://git.eden-emu.dev/eden-emu/eden' },
  { icon: 'bug-report', label: 'Reportar Bug', url: 'https://git.eden-emu.dev/eden-emu/eden/issues' },
  { icon: 'forum', label: 'Discord / Comunidade', url: 'https://discord.gg/eden-emulator' },
];

const BUILD_INFO = [
  { label: 'Versão do Launcher', value: '1.0.0' },
  { label: 'Nome do App', value: 'Yuzora' },
  { label: 'Pacote', value: 'com.dimm.yuzora' },
  { label: 'Eden Core', value: 'v0.8.x (fork Yuzu)' },
  { label: 'Plataforma', value: 'Android 10+' },
  { label: 'API Gráfica', value: 'Vulkan 1.1+' },
  { label: 'Arquitetura', value: 'ARM64-v8a' },
];

const DEVICE_INFO = [
  { label: 'Dispositivo de Referência', value: 'Galaxy M23' },
  { label: 'SoC', value: 'Snapdragon 750G (SM7225)' },
  { label: 'GPU', value: 'Adreno 619' },
  { label: 'Driver Recomendado', value: 'Turnip (Mesa Vulkan)' },
  { label: 'Resolução Recomendada', value: '720p (1280×720)' },
  { label: 'RAM Mínima', value: '4 GB' },
];

const APK_INSTRUCTIONS = `Para compilar o APK do Eden com suporte nativo:

1. Instale Android Studio + NDK r25+
2. Clone: git.eden-emu.dev/eden-emu/eden
3. Abra o projeto Android no Android Studio
4. Sync Gradle e configure NDK path
5. Build > Generate Signed APK

Permissões incluídas no manifest:
• READ/WRITE_EXTERNAL_STORAGE (Android 10)
• READ_MEDIA_IMAGES/VIDEO/AUDIO (Android 11+)
• MANAGE_EXTERNAL_STORAGE (Android 11+)

Expo compila apenas código JS/TS (React Native).
O Eden em C++ requer compilação nativa via Android Studio + NDK.`;

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();
  const { colors: C, isDark } = useThemeColors();

  const styles = useMemo(() => makeStyles(C), [C]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* Hero */}
        <View style={styles.hero}>
          <Image
            source={require('@/assets/images/performance_bg.png')}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={300}
          />
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <View style={[styles.heroBadge, { backgroundColor: C.accent }]}>
              <MaterialIcons name="videogame-asset" size={14} color="#FFFFFF" />
              <Text style={styles.heroBadgeText}>Nintendo Switch Emulator</Text>
            </View>
            <Text style={styles.heroTitle}>Yuzora</Text>
            <Text style={styles.heroSub}>Powered by Eden Core{'\n'}para Android</Text>
          </View>
        </View>

        {/* APK Build Info */}
        <TouchableOpacity
          style={[styles.buildAlert, { backgroundColor: C.accentSecondaryDim, borderColor: C.accentSecondary + '44' }]}
          onPress={() => showAlert('Como Compilar APK', APK_INSTRUCTIONS)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="info" size={20} color={C.accentSecondary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.buildAlertTitle, { color: C.accentSecondary }]}>Compilação do APK</Text>
            <Text style={styles.buildAlertDesc}>Toque para ver as instruções de build nativo com Android Studio + NDK</Text>
          </View>
          <MaterialIcons name="chevron-right" size={18} color={C.textMuted} />
        </TouchableOpacity>

        {/* Build Info */}
        <Text style={styles.groupLabel}>Informações do Build</Text>
        <View style={styles.group}>
          {BUILD_INFO.map((item, i) => (
            <View key={item.label}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={[styles.infoValue, item.label === 'Pacote' && { color: C.primary }]}>{item.value}</Text>
              </View>
              {i < BUILD_INFO.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* Device Reference */}
        <Text style={styles.groupLabel}>Dispositivo de Referência</Text>
        <View style={styles.group}>
          {DEVICE_INFO.map((item, i) => (
            <View key={item.label}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={[styles.infoValue, item.label === 'Driver Recomendado' && { color: C.primary }]}>
                  {item.value}
                </Text>
              </View>
              {i < DEVICE_INFO.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* Links */}
        <Text style={styles.groupLabel}>Links</Text>
        <View style={styles.group}>
          {LINKS.map((link, i) => (
            <View key={link.label}>
              <TouchableOpacity
                style={styles.linkItem}
                onPress={() => Linking.openURL(link.url).catch(() => showAlert('Erro', 'Não foi possível abrir o link.'))}
                activeOpacity={0.75}
              >
                <View style={styles.linkIcon}>
                  <MaterialIcons name={link.icon as any} size={20} color={C.primary} />
                </View>
                <Text style={styles.linkLabel}>{link.label}</Text>
                <MaterialIcons name="open-in-new" size={16} color={C.textMuted} />
              </TouchableOpacity>
              {i < LINKS.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* Download Source */}
        <TouchableOpacity
          style={[styles.downloadBtn, { backgroundColor: C.primary }]}
          onPress={() => Linking.openURL('https://git.eden-emu.dev/eden-emu/eden/archive/main.zip')}
          activeOpacity={0.85}
        >
          <MaterialIcons name="download" size={20} color={C.textOnPrimary} />
          <Text style={[styles.downloadBtnText, { color: C.textOnPrimary }]}>Baixar Código Fonte (.zip)</Text>
        </TouchableOpacity>

        <Text style={styles.license}>
          Eden Emulator é software livre licenciado sob GPLv3.{'\n'}
          Yuzora é um launcher front-end não-oficial.{'\n'}
          Samsung Galaxy M23 é marca registrada da Samsung Electronics.
        </Text>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (C: typeof DarkColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  content: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl },
  hero: { height: 200, borderRadius: BorderRadius.xl, overflow: 'hidden', marginBottom: Spacing.md, marginTop: Spacing.sm },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  heroContent: { flex: 1, justifyContent: 'flex-end', padding: Spacing.lg, gap: 6 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
  heroBadgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: '#FFFFFF' },
  heroTitle: { fontSize: 42, fontWeight: FontWeight.bold, color: '#FFFFFF', letterSpacing: -1 },
  heroSub: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.75)', lineHeight: 20 },
  buildAlert: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, padding: Spacing.md, gap: 12, marginBottom: Spacing.lg, borderWidth: 1 },
  buildAlertTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  buildAlertDesc: { fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2, lineHeight: 16 },
  groupLabel: { fontSize: 11, fontWeight: FontWeight.semibold, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginTop: Spacing.sm },
  group: { backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: C.border, marginBottom: Spacing.md, overflow: 'hidden' },
  divider: { height: 1, backgroundColor: C.border, marginLeft: Spacing.md },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14, gap: 12 },
  infoLabel: { fontSize: FontSize.sm, color: C.textSecondary, flex: 1 },
  infoValue: { fontSize: FontSize.sm, color: C.textPrimary, fontWeight: FontWeight.medium, textAlign: 'right', flex: 1 },
  linkItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14, gap: 12 },
  linkIcon: { width: 36, height: 36, borderRadius: BorderRadius.sm, backgroundColor: C.primaryMuted, justifyContent: 'center', alignItems: 'center' },
  linkLabel: { flex: 1, fontSize: FontSize.md, color: C.textPrimary, fontWeight: FontWeight.medium },
  downloadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: BorderRadius.lg, paddingVertical: 14, gap: Spacing.sm, marginBottom: Spacing.md },
  downloadBtnText: { fontSize: FontSize.md, fontWeight: FontWeight.bold },
  license: { fontSize: 11, color: C.textMuted, textAlign: 'center', lineHeight: 18, paddingHorizontal: Spacing.md },
});
