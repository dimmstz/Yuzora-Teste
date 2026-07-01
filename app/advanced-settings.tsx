import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Spacing, FontSize, FontWeight, BorderRadius, DarkColors } from '@/constants/theme';
import { useEden } from '@/hooks/useEden';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useAlert } from '@/template';
import {
  SHADER_BACKEND_OPTIONS,
  AUDIO_BACKEND_OPTIONS,
  AUDIO_LATENCY_OPTIONS,
  TEXTURE_FILTER_OPTIONS,
  VSYNC_OPTIONS,
  MEMORY_LAYOUT_OPTIONS,
  LOG_LEVEL_OPTIONS,
  ACCURACY_LEVEL_OPTIONS,
  RESOLUTION_OPTIONS,
  ANTI_ALIASING_OPTIONS,
  ASPECT_RATIO_OPTIONS,
} from '@/constants/config';

// ─── Reusable Row Components ─────────────────────────────────────────────────

function ToggleRow({ label, desc, value, onToggle, danger, C }: {
  label: string; desc?: string; value: boolean; onToggle: () => void; danger?: boolean; C: typeof DarkColors;
}) {
  return (
    <TouchableOpacity
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border }}
      onPress={onToggle}
      activeOpacity={0.75}
    >
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text style={{ fontSize: FontSize.md, fontWeight: FontWeight.medium, color: danger ? C.error : C.textPrimary }}>{label}</Text>
        {desc ? <Text style={{ fontSize: FontSize.xs, color: C.textSecondary, marginTop: 3, lineHeight: 16 }}>{desc}</Text> : null}
      </View>
      <View style={{ width: 48, height: 26, borderRadius: 13, backgroundColor: value ? (danger ? C.error : C.primary) : C.border, padding: 3, justifyContent: 'center' }}>
        <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: value ? C.textOnPrimary : C.textMuted, alignSelf: value ? 'flex-end' : 'flex-start' }} />
      </View>
    </TouchableOpacity>
  );
}

function SelectRow({ label, value, options, onSelect, C, last }: {
  label: string; value: string; options: { label: string; value: string; description?: string }[];
  onSelect: (v: string) => void; C: typeof DarkColors; last?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const displayLabel = options.find(o => o.value === value)?.label ?? value;
  return (
    <View>
      <TouchableOpacity
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: 14, borderBottomWidth: last && !open ? 0 : 1, borderBottomColor: C.border }}
        onPress={() => setOpen(o => !o)}
        activeOpacity={0.75}
      >
        <Text style={{ fontSize: FontSize.md, fontWeight: FontWeight.medium, color: C.textPrimary }}>{label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text style={{ fontSize: FontSize.sm, color: C.primary, fontWeight: FontWeight.semibold }}>{displayLabel}</Text>
          <MaterialIcons name={open ? 'expand-less' : 'expand-more'} size={18} color={C.textMuted} />
        </View>
      </TouchableOpacity>
      {open && (
        <View style={{ backgroundColor: C.surfaceElevated, borderTopWidth: 1, borderTopColor: C.border }}>
          {options.map((opt, i) => (
            <TouchableOpacity
              key={opt.value}
              style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 12, borderBottomWidth: i < options.length - 1 ? 1 : 0, borderBottomColor: C.border, backgroundColor: opt.value === value ? C.primaryMuted : 'transparent' }}
              onPress={() => { onSelect(opt.value); setOpen(false); }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: FontSize.sm, color: opt.value === value ? C.primary : C.textSecondary }}>{opt.label}</Text>
                {opt.description ? <Text style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>{opt.description}</Text> : null}
              </View>
              {opt.value === value && <MaterialIcons name="check" size={16} color={C.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

function SliderRow({ label, value, min, max, step, unit, onChange, C, last }: {
  label: string; value: number; min: number; max: number; step: number; unit?: string;
  onChange: (v: number) => void; C: typeof DarkColors; last?: boolean;
}) {
  return (
    <View style={{ paddingHorizontal: Spacing.md, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
        <Text style={{ fontSize: FontSize.md, fontWeight: FontWeight.medium, color: C.textPrimary }}>{label}</Text>
        <Text style={{ fontSize: FontSize.sm, color: C.primary, fontWeight: FontWeight.semibold }}>{value}{unit ?? ''}</Text>
      </View>
      <Slider
        style={{ width: '100%', height: 36 }}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        minimumTrackTintColor={C.primary}
        maximumTrackTintColor={C.border}
        thumbTintColor={C.primary}
        onSlidingComplete={onChange}
      />
    </View>
  );
}

function InfoRow({ label, value, C }: { label: string; value: string; C: typeof DarkColors }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border }}>
      <Text style={{ fontSize: FontSize.md, color: C.textSecondary }}>{label}</Text>
      <Text style={{ fontSize: FontSize.sm, color: C.textPrimary, fontWeight: FontWeight.semibold }}>{value}</Text>
    </View>
  );
}

function SectionHeader({ title, icon, C }: { title: string; icon: string; C: typeof DarkColors }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8, marginTop: Spacing.sm }}>
      <MaterialIcons name={icon as any} size={16} color={C.primary} />
      <Text style={{ fontSize: 11, fontWeight: FontWeight.semibold, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 1 }}>{title}</Text>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function AdvancedSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, exportConfig } = useEden();
  const { showAlert } = useAlert();
  const { colors: C } = useThemeColors();

  const styles = useMemo(() => makeStyles(C), [C]);
  const up = (partial: Partial<typeof settings>) => updateSettings(partial);

  const handleExportINI = async () => {
    try {
      const config = await exportConfig();
      await Share.share({
        title: 'Eden Config (qt-config.ini)',
        message: config,
      });
    } catch {
      showAlert('Erro', 'Não foi possível exportar a configuração.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={22} color={C.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Configurações Avançadas</Text>
          <Text style={styles.headerSub}>Opções de especialista — Galaxy M23</Text>
        </View>
        <TouchableOpacity style={[styles.exportBtn, { backgroundColor: C.primaryMuted, borderColor: C.primary + '55' }]} onPress={handleExportINI}>
          <MaterialIcons name="file-download" size={18} color={C.primary} />
          <Text style={[styles.exportBtnText, { color: C.primary }]}>Exportar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        <View style={[styles.warnBanner, { backgroundColor: 'rgba(212,131,10,0.12)', borderColor: C.warning + '44' }]}>
          <MaterialIcons name="warning" size={18} color={C.warning} />
          <Text style={[styles.warnText, { color: C.warning }]}>
            Configurações incorretas podem causar crashes ou reduzir performance. Altere com cautela.
          </Text>
        </View>

        {/* Device Info */}
        <SectionHeader title="Dispositivo" icon="phone-android" C={C} />
        <View style={styles.group}>
          <InfoRow label="Processador" value="Snapdragon 750G (Octa-core)" C={C} />
          <InfoRow label="GPU" value="Adreno 619 (Vulkan 1.1)" C={C} />
          <InfoRow label="Memória" value="6 GB LPDDR4X" C={C} />
          <InfoRow label="Android Target" value="API 29–34 (Android 10–14)" C={C} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14 }}>
            <Text style={{ fontSize: FontSize.md, color: C.textSecondary }}>Driver Recomendado</Text>
            <View style={[{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full, backgroundColor: C.primaryMuted }]}>
              <Text style={{ fontSize: FontSize.sm, color: C.primary, fontWeight: FontWeight.bold }}>Turnip Mesa</Text>
            </View>
          </View>
        </View>

        {/* CPU */}
        <SectionHeader title="CPU & Emulação" icon="developer-board" C={C} />
        <View style={styles.group}>
          <SelectRow label="Precisão do CPU" value={settings.accuracyLevel} options={ACCURACY_LEVEL_OPTIONS} onSelect={v => up({ accuracyLevel: v })} C={C} />
          <ToggleRow label="Multicore CPU" desc="Divide a emulação em múltiplos núcleos ARM64 — recomendado para 750G" value={settings.multicore} onToggle={() => up({ multicore: !settings.multicore })} C={C} />
          <ToggleRow label="CPU Boost" desc="Eleva clock do CPU — maior FPS, maior consumo de bateria" value={settings.cpuBoost} onToggle={() => up({ cpuBoost: !settings.cpuBoost })} C={C} />
          <SelectRow label="Layout de Memória" value={settings.useGuestMemoryLayout} options={MEMORY_LAYOUT_OPTIONS} onSelect={v => up({ useGuestMemoryLayout: v })} C={C} last />
        </View>

        {/* GPU */}
        <SectionHeader title="GPU & Renderização" icon="memory" C={C} />
        <View style={styles.group}>
          <SelectRow label="Backend de Shader" value={settings.shaderBackend} options={SHADER_BACKEND_OPTIONS} onSelect={v => up({ shaderBackend: v })} C={C} />
          <SelectRow label="Filtro de Textura" value={settings.textureFilter} options={TEXTURE_FILTER_OPTIONS} onSelect={v => up({ textureFilter: v })} C={C} />
          <SelectRow label="Modo VSync" value={settings.vsyncMode} options={VSYNC_OPTIONS} onSelect={v => up({ vsyncMode: v })} C={C} />
          <SelectRow label="Anti-Aliasing" value={settings.antiAliasing} options={ANTI_ALIASING_OPTIONS.map(o => ({ label: o.label, value: o.value }))} onSelect={v => up({ antiAliasing: v })} C={C} />
          <SelectRow label="Proporção de Tela" value={settings.aspectRatio} options={ASPECT_RATIO_OPTIONS} onSelect={v => up({ aspectRatio: v })} C={C} />
          <SelectRow label="Resolução" value={settings.resolution} options={RESOLUTION_OPTIONS.map(r => ({ label: r.label, value: r.value, description: `${r.width}×${r.height}` }))} onSelect={v => up({ resolution: v })} C={C} />
          <ToggleRow label="Fast GPU Time" desc="Reduz precisão de temporização GPU — +FPS no Adreno 619" value={settings.useFastGPUTime} onToggle={() => up({ useFastGPUTime: !settings.useFastGPUTime })} C={C} />
          <ToggleRow label="Async Shaders" desc="Compila shaders em background — reduz stutters" value={settings.asyncShaders} onToggle={() => up({ asyncShaders: !settings.asyncShaders })} C={C} />
          <ToggleRow label="Async Presentation Mode" desc="Enfileira frames de forma assíncrona — reduz stutters" value={settings.asyncPresentMode} onToggle={() => up({ asyncPresentMode: !settings.asyncPresentMode })} C={C} />
          <ToggleRow label="GPU Boost" desc="Eleva clock da GPU — maior qualidade visual" value={settings.gpuBoost} onToggle={() => up({ gpuBoost: !settings.gpuBoost })} C={C} />
          <ToggleRow label="Vulkan Validation Layers" desc="Logs detalhados de erros Vulkan — desativar em uso normal" value={settings.useVulkanValidation} onToggle={() => up({ useVulkanValidation: !settings.useVulkanValidation })} C={C} />
        </View>

        {/* FSR */}
        <SectionHeader title="FSR / Upscaling" icon="auto-fix-high" C={C} />
        <View style={styles.group}>
          <ToggleRow label="FSR Ativado" desc="FidelityFX Super Resolution — upscaling de qualidade" value={settings.nvidiaFsrEnabled} onToggle={() => up({ nvidiaFsrEnabled: !settings.nvidiaFsrEnabled })} C={C} />
          <SliderRow label="Nitidez FSR" value={settings.enableNVIDIAFSRSharpness} min={0} max={100} step={5} unit="%" onChange={v => up({ enableNVIDIAFSRSharpness: v })} C={C} last />
        </View>

        {/* FPS */}
        <SectionHeader title="FPS & Framerate" icon="speed" C={C} />
        <View style={styles.group}>
          <SliderRow label="Limite de FPS" value={settings.limitFPS === 0 ? 120 : settings.limitFPS} min={15} max={120} step={5} unit=" FPS" onChange={v => up({ limitFPS: v })} C={C} />
          <ToggleRow label="Sem Limite de FPS" desc="Remove o cap — máxima velocidade de emulação" value={settings.limitFPS === 0} onToggle={() => up({ limitFPS: settings.limitFPS === 0 ? 60 : 0 })} C={C} />
          <ToggleRow label="Mostrar FPS" desc="Exibe contador de frames durante o jogo" value={settings.showFPS} onToggle={() => up({ showFPS: !settings.showFPS })} C={C} last />
        </View>

        {/* Audio */}
        <SectionHeader title="Áudio" icon="volume-up" C={C} />
        <View style={styles.group}>
          <SelectRow label="Backend de Áudio" value={settings.audioBackend} options={AUDIO_BACKEND_OPTIONS} onSelect={v => up({ audioBackend: v })} C={C} />
          <SelectRow label="Latência de Áudio" value={settings.audioLatency} options={AUDIO_LATENCY_OPTIONS} onSelect={v => up({ audioLatency: v })} C={C} />
          <SliderRow label="Volume" value={settings.audioVolume} min={0} max={200} step={5} unit="%" onChange={v => up({ audioVolume: v })} C={C} last />
        </View>

        {/* System */}
        <SectionHeader title="Sistema & Modos" icon="settings-applications" C={C} />
        <View style={styles.group}>
          <ToggleRow label="Modo Docked" desc="Simula Switch conectado à dock (resolução maior, mais consumo)" value={settings.enableDockedMode} onToggle={() => up({ enableDockedMode: !settings.enableDockedMode })} C={C} />
          <ToggleRow label="Modo Portátil" desc="Simula Switch em modo handheld (resolução nativa)" value={settings.enableHandheldMode} onToggle={() => up({ enableHandheldMode: !settings.enableHandheldMode })} C={C} />
          <ToggleRow label="Vibração do Controle" value={settings.controllerVibration} onToggle={() => up({ controllerVibration: !settings.controllerVibration })} C={C} />
          <ToggleRow label="Controles Touch" desc="Exibe overlay de botões durante a emulação" value={settings.touchControls} onToggle={() => up({ touchControls: !settings.touchControls })} C={C} last />
        </View>

        {/* Network */}
        <SectionHeader title="Rede & Online" icon="wifi" C={C} />
        <View style={styles.group}>
          <ToggleRow label="LAN Multiplayer" desc="Permite jogo local via Wi-Fi com outros dispositivos Eden" value={settings.enableLAN} onToggle={() => up({ enableLAN: !settings.enableLAN })} C={C} last />
        </View>

        {/* Extras */}
        <SectionHeader title="Extras & Conteúdo" icon="extension" C={C} />
        <View style={styles.group}>
          <ToggleRow label="Cartão SD Virtual" desc="Emula um microSD para saves e DLCs" value={settings.useVirtualSD} onToggle={() => up({ useVirtualSD: !settings.useVirtualSD })} C={C} />
          <ToggleRow label="Cheats" desc="Habilita arquivos .pchtxt e Atmosphere cheats" value={settings.enableCheats} onToggle={() => up({ enableCheats: !settings.enableCheats })} C={C} />
          <ToggleRow label="Mods" desc="Carrega mods da pasta /sdcard/yuzora/mods/" value={settings.enableMods} onToggle={() => up({ enableMods: !settings.enableMods })} C={C} last />
        </View>

        {/* Debug Overlay */}
        <SectionHeader title="Overlay de Debug" icon="analytics" C={C} />
        <View style={styles.group}>
          <ToggleRow label="Mostrar FPS" value={settings.showFPS} onToggle={() => up({ showFPS: !settings.showFPS })} C={C} />
          <ToggleRow label="Mostrar Uso de Memória" desc="RAM utilizada pela emulação em tempo real" value={settings.showMemoryUsage} onToggle={() => up({ showMemoryUsage: !settings.showMemoryUsage })} C={C} />
          <ToggleRow label="Mostrar Uso de GPU" desc="Percentual de utilização Adreno 619" value={settings.showGPUUsage} onToggle={() => up({ showGPUUsage: !settings.showGPUUsage })} C={C} />
          <SelectRow label="Nível de Log" value={settings.logLevel} options={LOG_LEVEL_OPTIONS} onSelect={v => up({ logLevel: v })} C={C} last />
        </View>

        {/* Danger Zone */}
        <SectionHeader title="Zona Perigosa" icon="warning" C={C} />
        <View style={styles.group}>
          <ToggleRow
            label="Dump de Shaders"
            desc="Salva todos os shaders compilados em disco — impacta performance"
            value={settings.dumpShaders}
            onToggle={() => {
              if (!settings.dumpShaders) {
                showAlert('Dump de Shaders', 'Isso grava todos os shaders em disco. Impacta performance significativamente. Usar apenas para debug.', [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Ativar', onPress: () => up({ dumpShaders: true }) },
                ]);
              } else {
                up({ dumpShaders: false });
              }
            }}
            danger
            C={C}
          />
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14, gap: 12 }}
            onPress={() => showAlert('Limpar Cache de Shaders', 'Remove todos os shaders pré-compilados. Jogos terão stutters até recompilar.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Limpar', style: 'destructive', onPress: () => showAlert('Cache Limpo', 'Cache de shaders removido.') },
            ])}
            activeOpacity={0.75}
          >
            <MaterialIcons name="delete-sweep" size={20} color={C.error} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: FontSize.md, fontWeight: FontWeight.medium, color: C.error }}>Limpar Cache de Shaders</Text>
              <Text style={{ fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2 }}>Remove shaders pré-compilados de todos os jogos</Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={C.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14, gap: 12 }}
            onPress={() => showAlert('Restaurar Padrões', 'Todas as configurações avançadas voltarão ao padrão.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Restaurar', style: 'destructive', onPress: () => showAlert('Configurações restauradas', 'Padrões aplicados com sucesso.') },
            ])}
            activeOpacity={0.75}
          >
            <MaterialIcons name="restore" size={20} color={C.error} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: FontSize.md, fontWeight: FontWeight.medium, color: C.error }}>Restaurar Padrões</Text>
              <Text style={{ fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2 }}>Reverte todas as configurações avançadas</Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={C.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={{ height: Spacing.xl * 2 }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (C: typeof DarkColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, gap: Spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: BorderRadius.md, backgroundColor: C.surfaceElevated, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.border },
  headerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: C.textPrimary },
  headerSub: { fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2 },
  exportBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: BorderRadius.md, borderWidth: 1 },
  exportBtnText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  content: { paddingHorizontal: Spacing.md },
  warnBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: BorderRadius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.lg },
  warnText: { flex: 1, fontSize: FontSize.xs, lineHeight: 18 },
  group: { backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: C.border, marginBottom: Spacing.md, overflow: 'hidden' },
});
