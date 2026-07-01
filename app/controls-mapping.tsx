import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Spacing, FontSize, FontWeight, BorderRadius, DarkColors } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useAlert } from '@/template';

const { width: SCREEN_W } = Dimensions.get('window');

// ─── Types ────────────────────────────────────────────────────────────────────
interface ButtonConfig {
  id: string;
  label: string;
  size: number;       // 40–120
  opacity: number;    // 0–100
  visible: boolean;
  x: number;         // % of preview width
  y: number;         // % of preview height
  shape: 'circle' | 'rounded' | 'wide';
  category: 'face' | 'dpad' | 'shoulder' | 'system' | 'stick';
}

interface ControlsProfile {
  id: string;
  name: string;
  gameId?: string;   // undefined = global default
  globalOpacity: number;
  globalScale: number;
  buttons: ButtonConfig[];
}

// ─── Default Layout ───────────────────────────────────────────────────────────
const DEFAULT_BUTTONS: ButtonConfig[] = [
  // Face buttons (right side)
  { id: 'btn_a', label: 'A', size: 52, opacity: 85, visible: true, x: 83, y: 62, shape: 'circle', category: 'face' },
  { id: 'btn_b', label: 'B', size: 52, opacity: 85, visible: true, x: 75, y: 70, shape: 'circle', category: 'face' },
  { id: 'btn_x', label: 'X', size: 52, opacity: 85, visible: true, x: 75, y: 54, shape: 'circle', category: 'face' },
  { id: 'btn_y', label: 'Y', size: 52, opacity: 85, visible: true, x: 67, y: 62, shape: 'circle', category: 'face' },

  // D-pad (left side)
  { id: 'dpad_up',    label: '↑', size: 42, opacity: 80, visible: true, x: 20, y: 54, shape: 'circle', category: 'dpad' },
  { id: 'dpad_down',  label: '↓', size: 42, opacity: 80, visible: true, x: 20, y: 70, shape: 'circle', category: 'dpad' },
  { id: 'dpad_left',  label: '←', size: 42, opacity: 80, visible: true, x: 12, y: 62, shape: 'circle', category: 'dpad' },
  { id: 'dpad_right', label: '→', size: 42, opacity: 80, visible: true, x: 28, y: 62, shape: 'circle', category: 'dpad' },

  // Shoulder buttons
  { id: 'btn_l',  label: 'L',  size: 56, opacity: 80, visible: true, x: 12, y: 12, shape: 'wide', category: 'shoulder' },
  { id: 'btn_r',  label: 'R',  size: 56, opacity: 80, visible: true, x: 75, y: 12, shape: 'wide', category: 'shoulder' },
  { id: 'btn_zl', label: 'ZL', size: 56, opacity: 80, visible: true, x: 12, y: 4,  shape: 'wide', category: 'shoulder' },
  { id: 'btn_zr', label: 'ZR', size: 56, opacity: 80, visible: true, x: 75, y: 4,  shape: 'wide', category: 'shoulder' },

  // Sticks
  { id: 'stick_l', label: 'L3', size: 70, opacity: 75, visible: true, x: 30, y: 76, shape: 'circle', category: 'stick' },
  { id: 'stick_r', label: 'R3', size: 70, opacity: 75, visible: true, x: 57, y: 76, shape: 'circle', category: 'stick' },

  // System buttons
  { id: 'btn_plus',       label: '+',   size: 36, opacity: 75, visible: true, x: 62, y: 36, shape: 'circle', category: 'system' },
  { id: 'btn_minus',      label: '−',   size: 36, opacity: 75, visible: true, x: 35, y: 36, shape: 'circle', category: 'system' },
  { id: 'btn_home',       label: '⌂',   size: 36, opacity: 70, visible: true, x: 50, y: 84, shape: 'circle', category: 'system' },
  { id: 'btn_screenshot', label: '📷',  size: 32, opacity: 70, visible: true, x: 42, y: 36, shape: 'circle', category: 'system' },
];

const DEFAULT_PROFILE: ControlsProfile = {
  id: 'default',
  name: 'Padrão',
  globalOpacity: 100,
  globalScale: 100,
  buttons: DEFAULT_BUTTONS,
};

const PRESET_PROFILES: Omit<ControlsProfile, 'id'>[] = [
  {
    name: 'Compacto',
    globalOpacity: 70,
    globalScale: 75,
    buttons: DEFAULT_BUTTONS.map(b => ({ ...b, size: Math.round(b.size * 0.8) })),
  },
  {
    name: 'Grande',
    globalOpacity: 90,
    globalScale: 120,
    buttons: DEFAULT_BUTTONS.map(b => ({ ...b, size: Math.round(b.size * 1.25) })),
  },
  {
    name: 'Mínimo',
    globalOpacity: 60,
    globalScale: 85,
    buttons: DEFAULT_BUTTONS.map(b => ({
      ...b,
      visible: ['btn_a', 'btn_b', 'btn_x', 'btn_y', 'stick_l', 'stick_r', 'btn_l', 'btn_r', 'btn_zl', 'btn_zr'].includes(b.id),
    })),
  },
];

const CATEGORY_ICONS: Record<string, string> = {
  face: 'gamepad',
  dpad: 'gamepad-square',
  shoulder: 'drag-horizontal-variant',
  system: 'dots-horizontal',
  stick: 'circle-outline',
};

const CATEGORY_LABELS: Record<string, string> = {
  face: 'Botões de Ação',
  dpad: 'D-Pad',
  shoulder: 'Ombros (L/R/ZL/ZR)',
  system: 'Sistema (+/−/Home)',
  stick: 'Analógicos',
};

const STORAGE_KEY = 'yuzora_controls_profile';

// ─── Button on Preview ────────────────────────────────────────────────────────
function OverlayButton({
  btn,
  selected,
  onSelect,
  scale,
  opacity,
  C,
}: {
  btn: ButtonConfig;
  selected: boolean;
  onSelect: () => void;
  scale: number;
  opacity: number;
  C: typeof DarkColors;
}) {
  if (!btn.visible) return null;
  const scaledSize = Math.round(btn.size * (scale / 100));
  const isWide = btn.shape === 'wide';
  const w = isWide ? scaledSize * 1.5 : scaledSize;
  const h = isWide ? scaledSize * 0.55 : scaledSize;

  const finalOpacity = (opacity / 100) * (btn.opacity / 100);

  return (
    <TouchableOpacity
      onPress={onSelect}
      style={{
        position: 'absolute',
        left: `${btn.x}%`,
        top: `${btn.y}%`,
        width: w,
        height: h,
        marginLeft: -(w / 2),
        marginTop: -(h / 2),
        borderRadius: isWide ? BorderRadius.sm : scaledSize / 2,
        backgroundColor: selected ? C.primary : btn.category === 'face' ? C.accent : btn.category === 'stick' ? C.primaryDim : '#3A3A3A',
        opacity: finalOpacity,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? '#FFF' : 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
      } as any}
      activeOpacity={0.8}
    >
      <Text style={{ fontSize: Math.max(9, scaledSize * 0.28), color: '#FFFFFF', fontWeight: FontWeight.bold, textAlign: 'center' }}>
        {btn.label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ControlsMappingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();
  const { colors: C, isDark } = useThemeColors();

  const [profile, setProfile] = useState<ControlsProfile>({ ...DEFAULT_PROFILE, buttons: [...DEFAULT_BUTTONS] });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('face');
  const [saved, setSaved] = useState(false);

  const styles = useMemo(() => makeStyles(C), [C]);

  const selectedBtn = useMemo(() =>
    profile.buttons.find(b => b.id === selectedId) ?? null,
    [profile.buttons, selectedId]
  );

  const updateButton = useCallback((id: string, changes: Partial<ButtonConfig>) => {
    setProfile(prev => ({
      ...prev,
      buttons: prev.buttons.map(b => b.id === id ? { ...b, ...changes } : b),
    }));
    setSaved(false);
  }, []);

  const updateGlobal = useCallback((changes: Partial<ControlsProfile>) => {
    setProfile(prev => ({ ...prev, ...changes }));
    setSaved(false);
  }, []);

  const handleSave = useCallback(async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      setSaved(true);
      showAlert('Salvo', 'Configuração de controles salva com sucesso.');
    } catch {
      showAlert('Erro', 'Não foi possível salvar as configurações.');
    }
  }, [profile, showAlert]);

  const handleApplyPreset = (preset: Omit<ControlsProfile, 'id'>) => {
    showAlert(
      `Aplicar preset "${preset.name}"?`,
      'Isso substituirá as configurações atuais.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Aplicar',
          onPress: () => {
            setProfile({ id: 'custom', ...preset });
            setSaved(false);
          },
        },
      ]
    );
  };

  const handleReset = () => {
    showAlert('Restaurar padrão?', 'Todas as posições e tamanhos voltarão ao layout padrão.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Restaurar',
        style: 'destructive',
        onPress: () => {
          setProfile({ ...DEFAULT_PROFILE, buttons: [...DEFAULT_BUTTONS] });
          setSelectedId(null);
          setSaved(false);
        },
      },
    ]);
  };

  const categories = useMemo(() => {
    const cats: Record<string, ButtonConfig[]> = {};
    for (const btn of profile.buttons) {
      if (!cats[btn.category]) cats[btn.category] = [];
      cats[btn.category].push(btn);
    }
    return cats;
  }, [profile.buttons]);

  // Preview dimensions
  const PREVIEW_W = SCREEN_W - Spacing.md * 2;
  const PREVIEW_H = Math.round(PREVIEW_W * 0.58);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={22} color={C.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Controles Touch</Text>
          <Text style={styles.headerSub}>Layout Nintendo Switch · Overlay virtual</Text>
        </View>
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saved ? C.primaryMuted : C.primary }]}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <MaterialIcons name={saved ? 'check' : 'save'} size={18} color={saved ? C.primary : C.textOnPrimary} />
          <Text style={[styles.saveBtnText, { color: saved ? C.primary : C.textOnPrimary }]}>
            {saved ? 'Salvo' : 'Salvar'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* Overlay Preview */}
        <View style={[styles.previewCard, { height: PREVIEW_H }]}>
          <View style={styles.previewBg}>
            {/* Phone frame lines for visual reference */}
            <View style={styles.previewCenterLine} />
            <Text style={styles.previewHint}>
              {selectedId ? `Editando: ${selectedBtn?.label}` : 'Toque num botão para editar'}
            </Text>
          </View>
          {profile.buttons.map(btn => (
            <OverlayButton
              key={btn.id}
              btn={btn}
              selected={btn.id === selectedId}
              onSelect={() => setSelectedId(btn.id === selectedId ? null : btn.id)}
              scale={profile.globalScale}
              opacity={profile.globalOpacity / 100}
              C={C}
            />
          ))}
        </View>

        {/* Global Controls */}
        <Text style={styles.sectionLabel}>Configurações Globais</Text>
        <View style={styles.group}>
          <View style={styles.sliderRow}>
            <View style={styles.sliderHeader}>
              <MaterialIcons name="opacity" size={16} color={C.primary} />
              <Text style={styles.sliderLabel}>Opacidade Global</Text>
              <Text style={[styles.sliderValue, { color: C.primary }]}>{profile.globalOpacity}%</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 36 }}
              minimumValue={20}
              maximumValue={100}
              step={5}
              value={profile.globalOpacity}
              minimumTrackTintColor={C.primary}
              maximumTrackTintColor={C.border}
              thumbTintColor={C.primary}
              onSlidingComplete={v => updateGlobal({ globalOpacity: Math.round(v) })}
            />
          </View>

          <View style={[styles.sliderRow, { borderTopWidth: 1, borderTopColor: C.border }]}>
            <View style={styles.sliderHeader}>
              <MaterialIcons name="zoom-in" size={16} color={C.accent} />
              <Text style={styles.sliderLabel}>Escala Global</Text>
              <Text style={[styles.sliderValue, { color: C.accent }]}>{profile.globalScale}%</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 36 }}
              minimumValue={60}
              maximumValue={150}
              step={5}
              value={profile.globalScale}
              minimumTrackTintColor={C.accent}
              maximumTrackTintColor={C.border}
              thumbTintColor={C.accent}
              onSlidingComplete={v => updateGlobal({ globalScale: Math.round(v) })}
            />
          </View>
        </View>

        {/* Selected Button Editor */}
        {selectedBtn ? (
          <>
            <Text style={styles.sectionLabel}>
              Editando: <Text style={{ color: C.primary }}>{selectedBtn.label}</Text>
            </Text>
            <View style={styles.group}>
              {/* Size */}
              <View style={styles.sliderRow}>
                <View style={styles.sliderHeader}>
                  <MaterialIcons name="open-with" size={16} color={C.primary} />
                  <Text style={styles.sliderLabel}>Tamanho</Text>
                  <Text style={[styles.sliderValue, { color: C.primary }]}>{selectedBtn.size}px</Text>
                </View>
                <Slider
                  style={{ width: '100%', height: 36 }}
                  minimumValue={28}
                  maximumValue={120}
                  step={4}
                  value={selectedBtn.size}
                  minimumTrackTintColor={C.primary}
                  maximumTrackTintColor={C.border}
                  thumbTintColor={C.primary}
                  onSlidingComplete={v => updateButton(selectedBtn.id, { size: Math.round(v) })}
                />
              </View>

              {/* Opacity */}
              <View style={[styles.sliderRow, { borderTopWidth: 1, borderTopColor: C.border }]}>
                <View style={styles.sliderHeader}>
                  <MaterialIcons name="opacity" size={16} color={C.accent} />
                  <Text style={styles.sliderLabel}>Opacidade Individual</Text>
                  <Text style={[styles.sliderValue, { color: C.accent }]}>{selectedBtn.opacity}%</Text>
                </View>
                <Slider
                  style={{ width: '100%', height: 36 }}
                  minimumValue={20}
                  maximumValue={100}
                  step={5}
                  value={selectedBtn.opacity}
                  minimumTrackTintColor={C.accent}
                  maximumTrackTintColor={C.border}
                  thumbTintColor={C.accent}
                  onSlidingComplete={v => updateButton(selectedBtn.id, { opacity: Math.round(v) })}
                />
              </View>

              {/* Visibility toggle */}
              <TouchableOpacity
                style={styles.toggleRowItem}
                onPress={() => updateButton(selectedBtn.id, { visible: !selectedBtn.visible })}
                activeOpacity={0.75}
              >
                <MaterialIcons
                  name={selectedBtn.visible ? 'visibility' : 'visibility-off'}
                  size={20}
                  color={selectedBtn.visible ? C.primary : C.textMuted}
                />
                <Text style={[styles.toggleLabel, { color: selectedBtn.visible ? C.textPrimary : C.textMuted }]}>
                  {selectedBtn.visible ? 'Visível no overlay' : 'Oculto no overlay'}
                </Text>
                <View style={[styles.toggle, selectedBtn.visible && { backgroundColor: C.primary }]}>
                  <View style={[styles.toggleThumb, selectedBtn.visible && styles.toggleThumbOn]} />
                </View>
              </TouchableOpacity>
            </View>
          </>
        ) : null}

        {/* Button Categories */}
        <Text style={styles.sectionLabel}>Visibilidade por Botão</Text>
        {Object.entries(categories).map(([cat, buttons]) => (
          <View key={cat} style={styles.categoryBlock}>
            <TouchableOpacity
              style={styles.categoryHeader}
              onPress={() => setExpandedCategory(expandedCategory === cat ? null : cat)}
              activeOpacity={0.75}
            >
              <MaterialCommunityIcons
                name={CATEGORY_ICONS[cat] as any}
                size={18}
                color={C.primary}
              />
              <Text style={styles.categoryTitle}>{CATEGORY_LABELS[cat]}</Text>
              <Text style={styles.categoryCount}>
                {buttons.filter(b => b.visible).length}/{buttons.length} visíveis
              </Text>
              <MaterialIcons
                name={expandedCategory === cat ? 'expand-less' : 'expand-more'}
                size={18}
                color={C.textMuted}
              />
            </TouchableOpacity>

            {expandedCategory === cat && (
              <View style={styles.categoryButtons}>
                {buttons.map((btn, i) => (
                  <View key={btn.id}>
                    <TouchableOpacity
                      style={[
                        styles.buttonRow,
                        selectedId === btn.id && { backgroundColor: C.primaryMuted },
                      ]}
                      onPress={() => setSelectedId(btn.id === selectedId ? null : btn.id)}
                      activeOpacity={0.75}
                    >
                      {/* Button preview dot */}
                      <View style={[styles.btnDot, { backgroundColor: btn.visible ? C.primary : C.border }]}>
                        <Text style={styles.btnDotLabel}>{btn.label.length <= 2 ? btn.label : btn.label[0]}</Text>
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={[styles.btnLabel, !btn.visible && { color: C.textMuted }]}>
                          {btn.label === '↑' ? 'D-pad Cima' :
                            btn.label === '↓' ? 'D-pad Baixo' :
                              btn.label === '←' ? 'D-pad Esquerda' :
                                btn.label === '→' ? 'D-pad Direita' :
                                  btn.id === 'stick_l' ? 'Analógico Esquerdo' :
                                    btn.id === 'stick_r' ? 'Analógico Direito' :
                                      btn.id === 'btn_home' ? 'Home' :
                                        btn.id === 'btn_screenshot' ? 'Captura de Tela' :
                                          `Botão ${btn.label}`}
                        </Text>
                        <Text style={styles.btnMeta}>
                          {btn.size}px · {btn.opacity}% opacidade
                        </Text>
                      </View>

                      <TouchableOpacity
                        onPress={() => updateButton(btn.id, { visible: !btn.visible })}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        style={[styles.visToggle, btn.visible && { backgroundColor: C.primaryMuted, borderColor: C.primary }]}
                      >
                        <MaterialIcons
                          name={btn.visible ? 'visibility' : 'visibility-off'}
                          size={16}
                          color={btn.visible ? C.primary : C.textMuted}
                        />
                      </TouchableOpacity>
                    </TouchableOpacity>
                    {i < buttons.length - 1 && <View style={styles.divider} />}
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}

        {/* Presets */}
        <Text style={styles.sectionLabel}>Presets Rápidos</Text>
        <View style={styles.presetRow}>
          {PRESET_PROFILES.map(preset => (
            <TouchableOpacity
              key={preset.name}
              style={styles.presetCard}
              onPress={() => handleApplyPreset(preset)}
              activeOpacity={0.8}
            >
              <MaterialIcons name="dashboard-customize" size={22} color={C.primary} />
              <Text style={styles.presetName}>{preset.name}</Text>
              <Text style={styles.presetDesc}>
                {preset.globalScale}% escala · {preset.globalOpacity}% opacidade
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Info banner */}
        <View style={[styles.infoBanner, { borderColor: C.accentSecondary + '44', backgroundColor: C.accentSecondaryDim }]}>
          <MaterialIcons name="info-outline" size={18} color={C.accentSecondary} />
          <Text style={[styles.infoText, { color: C.accentSecondary }]}>
            O overlay de controles é exibido sobre o jogo durante a emulação.
            Perfis por jogo serão vinculados automaticamente ao abrir cada ROM.
          </Text>
        </View>

        {/* Reset */}
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset} activeOpacity={0.8}>
          <MaterialIcons name="restore" size={18} color={C.error} />
          <Text style={styles.resetText}>Restaurar Layout Padrão</Text>
        </TouchableOpacity>

        <View style={{ height: Spacing.xl * 2 }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (C: typeof DarkColors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, gap: Spacing.sm,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: BorderRadius.md,
    backgroundColor: C.surfaceElevated, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: C.border,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: C.textPrimary },
  headerSub: { fontSize: FontSize.xs, color: C.textSecondary, marginTop: 2 },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    borderRadius: BorderRadius.md,
  },
  saveBtnText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },

  content: { paddingHorizontal: Spacing.md },

  // Preview
  previewCard: {
    backgroundColor: '#0D0D0D',
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: C.border,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  previewBg: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewCenterLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  previewHint: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.18)',
    letterSpacing: 0.5,
  },

  // Sections
  sectionLabel: {
    fontSize: 11, fontWeight: FontWeight.semibold, color: C.textMuted,
    textTransform: 'uppercase', letterSpacing: 1,
    marginBottom: 8, marginTop: Spacing.sm,
  },
  group: {
    backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: C.border, marginBottom: Spacing.md, overflow: 'hidden',
  },

  // Sliders
  sliderRow: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  sliderHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  sliderLabel: { flex: 1, fontSize: FontSize.md, color: C.textPrimary, fontWeight: FontWeight.medium },
  sliderValue: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },

  // Toggle row
  toggleRowItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: Spacing.md, paddingVertical: 14,
    borderTopWidth: 1, borderTopColor: C.border,
  },
  toggleLabel: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.medium, color: C.textPrimary },
  toggle: { width: 48, height: 26, borderRadius: 13, backgroundColor: C.border, padding: 3 },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.textMuted },
  toggleThumbOn: { backgroundColor: C.textOnPrimary, alignSelf: 'flex-end' },

  // Categories
  categoryBlock: {
    backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: C.border, marginBottom: Spacing.sm, overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: Spacing.md, paddingVertical: 14,
  },
  categoryTitle: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: C.textPrimary },
  categoryCount: { fontSize: FontSize.xs, color: C.textMuted },
  categoryButtons: { borderTopWidth: 1, borderTopColor: C.border },
  buttonRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: Spacing.md, paddingVertical: 12,
  },
  btnDot: {
    width: 36, height: 36, borderRadius: 18,
    justifyContent: 'center', alignItems: 'center',
  },
  btnDotLabel: { fontSize: 11, color: C.textOnPrimary, fontWeight: FontWeight.bold },
  btnLabel: { fontSize: FontSize.sm, color: C.textPrimary, fontWeight: FontWeight.medium },
  btnMeta: { fontSize: FontSize.xs, color: C.textMuted, marginTop: 2 },
  visToggle: {
    width: 32, height: 32, borderRadius: BorderRadius.sm,
    backgroundColor: C.surfaceElevated, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: C.border,
  },
  divider: { height: 1, backgroundColor: C.border, marginLeft: 58 },

  // Presets
  presetRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  presetCard: {
    flex: 1, backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: C.border, padding: Spacing.sm + 4,
    alignItems: 'center', gap: 6,
  },
  presetName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: C.textPrimary, textAlign: 'center' },
  presetDesc: { fontSize: 10, color: C.textMuted, textAlign: 'center', lineHeight: 14 },

  // Info
  infoBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    borderRadius: BorderRadius.md, borderWidth: 1,
    padding: Spacing.md, marginBottom: Spacing.md,
  },
  infoText: { flex: 1, fontSize: FontSize.xs, lineHeight: 18 },

  // Reset
  resetBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: BorderRadius.lg, paddingVertical: 14, gap: Spacing.sm,
    borderWidth: 1, borderColor: C.error + '44',
    backgroundColor: 'rgba(212,34,34,0.06)',
  },
  resetText: { fontSize: FontSize.md, color: C.error, fontWeight: FontWeight.semibold },
});
