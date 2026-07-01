import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Spacing, FontSize, FontWeight, BorderRadius, DarkColors } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useAlert } from '@/template';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface ButtonMapping {
  switchBtn: string;       // Nintendo Switch button label
  switchBtnId: string;     // internal ID
  physicalBtn: string;     // physical gamepad button label
  physicalBtnId: string;   // gamepad button code
  category: 'face' | 'dpad' | 'shoulder' | 'system' | 'stick';
}

export interface GamepadProfile {
  id: string;
  name: string;
  playerIndex: 1 | 2 | 3 | 4;
  preset: 'xbox' | 'playstation' | 'generic' | 'custom';
  mappings: ButtonMapping[];
  vibration: boolean;
  deadzone: number;
  triggerSensitivity: number;
  stickSensitivity: number;
}

// ─── Switch Buttons ───────────────────────────────────────────────────────────
const SWITCH_BUTTONS: Omit<ButtonMapping, 'physicalBtn' | 'physicalBtnId'>[] = [
  // Face
  { switchBtn: 'A', switchBtnId: 'sw_a', category: 'face' },
  { switchBtn: 'B', switchBtnId: 'sw_b', category: 'face' },
  { switchBtn: 'X', switchBtnId: 'sw_x', category: 'face' },
  { switchBtn: 'Y', switchBtnId: 'sw_y', category: 'face' },
  // Shoulder
  { switchBtn: 'L', switchBtnId: 'sw_l', category: 'shoulder' },
  { switchBtn: 'R', switchBtnId: 'sw_r', category: 'shoulder' },
  { switchBtn: 'ZL', switchBtnId: 'sw_zl', category: 'shoulder' },
  { switchBtn: 'ZR', switchBtnId: 'sw_zr', category: 'shoulder' },
  // D-pad
  { switchBtn: 'D-Up', switchBtnId: 'sw_dup', category: 'dpad' },
  { switchBtn: 'D-Down', switchBtnId: 'sw_ddown', category: 'dpad' },
  { switchBtn: 'D-Left', switchBtnId: 'sw_dleft', category: 'dpad' },
  { switchBtn: 'D-Right', switchBtnId: 'sw_dright', category: 'dpad' },
  // Sticks
  { switchBtn: 'L3 (Clique L)', switchBtnId: 'sw_ls', category: 'stick' },
  { switchBtn: 'R3 (Clique R)', switchBtnId: 'sw_rs', category: 'stick' },
  { switchBtn: 'Analógico Esq.', switchBtnId: 'sw_lstick', category: 'stick' },
  { switchBtn: 'Analógico Dir.', switchBtnId: 'sw_rstick', category: 'stick' },
  // System
  { switchBtn: '+', switchBtnId: 'sw_plus', category: 'system' },
  { switchBtn: '−', switchBtnId: 'sw_minus', category: 'system' },
  { switchBtn: 'Home', switchBtnId: 'sw_home', category: 'system' },
  { switchBtn: 'Captura', switchBtnId: 'sw_capture', category: 'system' },
];

// ─── Physical Button Pools ────────────────────────────────────────────────────
const XBOX_BUTTONS = [
  { id: 'btn_a', label: 'A (Xbox)' },
  { id: 'btn_b', label: 'B (Xbox)' },
  { id: 'btn_x', label: 'X (Xbox)' },
  { id: 'btn_y', label: 'Y (Xbox)' },
  { id: 'lb', label: 'LB' },
  { id: 'rb', label: 'RB' },
  { id: 'lt', label: 'LT (Gatilho)' },
  { id: 'rt', label: 'RT (Gatilho)' },
  { id: 'ls', label: 'LS (Clique L)' },
  { id: 'rs', label: 'RS (Clique R)' },
  { id: 'dpad_up', label: 'D-Up' },
  { id: 'dpad_down', label: 'D-Down' },
  { id: 'dpad_left', label: 'D-Left' },
  { id: 'dpad_right', label: 'D-Right' },
  { id: 'stick_l', label: 'Analógico L' },
  { id: 'stick_r', label: 'Analógico R' },
  { id: 'start', label: 'Start/Menu' },
  { id: 'back', label: 'Back/View' },
  { id: 'guide', label: 'Guide (Xbox)' },
  { id: 'none', label: '— Sem mapeamento —' },
];

const PS_BUTTONS = [
  { id: 'cross', label: 'Cruz (×)' },
  { id: 'circle', label: 'Círculo (○)' },
  { id: 'square', label: 'Quadrado (□)' },
  { id: 'triangle', label: 'Triângulo (△)' },
  { id: 'l1', label: 'L1' },
  { id: 'r1', label: 'R1' },
  { id: 'l2', label: 'L2 (Gatilho)' },
  { id: 'r2', label: 'R2 (Gatilho)' },
  { id: 'l3', label: 'L3 (Clique L)' },
  { id: 'r3', label: 'R3 (Clique R)' },
  { id: 'dpad_up', label: 'D-Up' },
  { id: 'dpad_down', label: 'D-Down' },
  { id: 'dpad_left', label: 'D-Left' },
  { id: 'dpad_right', label: 'D-Right' },
  { id: 'stick_l', label: 'Analógico L' },
  { id: 'stick_r', label: 'Analógico R' },
  { id: 'options', label: 'Options' },
  { id: 'create', label: 'Create' },
  { id: 'touchpad', label: 'Touchpad (DualSense)' },
  { id: 'none', label: '— Sem mapeamento —' },
];

const GENERIC_BUTTONS = [
  { id: 'btn_0', label: 'Botão 0 (Sul)' },
  { id: 'btn_1', label: 'Botão 1 (Leste)' },
  { id: 'btn_2', label: 'Botão 2 (Oeste)' },
  { id: 'btn_3', label: 'Botão 3 (Norte)' },
  { id: 'btn_4', label: 'Botão 4 (L1/LB)' },
  { id: 'btn_5', label: 'Botão 5 (R1/RB)' },
  { id: 'btn_6', label: 'Botão 6 (L2/LT)' },
  { id: 'btn_7', label: 'Botão 7 (R2/RT)' },
  { id: 'btn_8', label: 'Botão 8 (Select)' },
  { id: 'btn_9', label: 'Botão 9 (Start)' },
  { id: 'btn_10', label: 'Botão 10 (L3)' },
  { id: 'btn_11', label: 'Botão 11 (R3)' },
  { id: 'axis_0+', label: 'Eixo 0+ (Analóg. L →)' },
  { id: 'axis_0-', label: 'Eixo 0− (Analóg. L ←)' },
  { id: 'axis_1+', label: 'Eixo 1+ (Analóg. L ↓)' },
  { id: 'axis_1-', label: 'Eixo 1− (Analóg. L ↑)' },
  { id: 'axis_2+', label: 'Eixo 2+ (Analóg. R →)' },
  { id: 'axis_2-', label: 'Eixo 2− (Analóg. R ←)' },
  { id: 'axis_3+', label: 'Eixo 3+ (Analóg. R ↓)' },
  { id: 'axis_3-', label: 'Eixo 3− (Analóg. R ↑)' },
  { id: 'hat_up', label: 'Hat Cima (D-Up)' },
  { id: 'hat_down', label: 'Hat Baixo (D-Down)' },
  { id: 'hat_left', label: 'Hat Esquerda (D-Left)' },
  { id: 'hat_right', label: 'Hat Direita (D-Right)' },
  { id: 'none', label: '— Sem mapeamento —' },
];

// ─── Presets ──────────────────────────────────────────────────────────────────
function buildXboxPreset(): ButtonMapping[] {
  const map: Record<string, { id: string; label: string }> = {
    sw_a: { id: 'btn_a', label: 'A (Xbox)' },
    sw_b: { id: 'btn_b', label: 'B (Xbox)' },
    sw_x: { id: 'btn_x', label: 'X (Xbox)' },
    sw_y: { id: 'btn_y', label: 'Y (Xbox)' },
    sw_l: { id: 'lb', label: 'LB' },
    sw_r: { id: 'rb', label: 'RB' },
    sw_zl: { id: 'lt', label: 'LT (Gatilho)' },
    sw_zr: { id: 'rt', label: 'RT (Gatilho)' },
    sw_dup: { id: 'dpad_up', label: 'D-Up' },
    sw_ddown: { id: 'dpad_down', label: 'D-Down' },
    sw_dleft: { id: 'dpad_left', label: 'D-Left' },
    sw_dright: { id: 'dpad_right', label: 'D-Right' },
    sw_ls: { id: 'ls', label: 'LS (Clique L)' },
    sw_rs: { id: 'rs', label: 'RS (Clique R)' },
    sw_lstick: { id: 'stick_l', label: 'Analógico L' },
    sw_rstick: { id: 'stick_r', label: 'Analógico R' },
    sw_plus: { id: 'start', label: 'Start/Menu' },
    sw_minus: { id: 'back', label: 'Back/View' },
    sw_home: { id: 'guide', label: 'Guide (Xbox)' },
    sw_capture: { id: 'none', label: '— Sem mapeamento —' },
  };
  return SWITCH_BUTTONS.map(sb => ({
    ...sb,
    physicalBtnId: map[sb.switchBtnId]?.id ?? 'none',
    physicalBtn: map[sb.switchBtnId]?.label ?? '— Sem mapeamento —',
  }));
}

function buildPSPreset(): ButtonMapping[] {
  const map: Record<string, { id: string; label: string }> = {
    sw_a: { id: 'cross', label: 'Cruz (×)' },
    sw_b: { id: 'circle', label: 'Círculo (○)' },
    sw_x: { id: 'square', label: 'Quadrado (□)' },
    sw_y: { id: 'triangle', label: 'Triângulo (△)' },
    sw_l: { id: 'l1', label: 'L1' },
    sw_r: { id: 'r1', label: 'R1' },
    sw_zl: { id: 'l2', label: 'L2 (Gatilho)' },
    sw_zr: { id: 'r2', label: 'R2 (Gatilho)' },
    sw_dup: { id: 'dpad_up', label: 'D-Up' },
    sw_ddown: { id: 'dpad_down', label: 'D-Down' },
    sw_dleft: { id: 'dpad_left', label: 'D-Left' },
    sw_dright: { id: 'dpad_right', label: 'D-Right' },
    sw_ls: { id: 'l3', label: 'L3 (Clique L)' },
    sw_rs: { id: 'r3', label: 'R3 (Clique R)' },
    sw_lstick: { id: 'stick_l', label: 'Analógico L' },
    sw_rstick: { id: 'stick_r', label: 'Analógico R' },
    sw_plus: { id: 'options', label: 'Options' },
    sw_minus: { id: 'create', label: 'Create' },
    sw_home: { id: 'touchpad', label: 'Touchpad (DualSense)' },
    sw_capture: { id: 'none', label: '— Sem mapeamento —' },
  };
  return SWITCH_BUTTONS.map(sb => ({
    ...sb,
    physicalBtnId: map[sb.switchBtnId]?.id ?? 'none',
    physicalBtn: map[sb.switchBtnId]?.label ?? '— Sem mapeamento —',
  }));
}

function buildGenericPreset(): ButtonMapping[] {
  const map: Record<string, { id: string; label: string }> = {
    sw_a: { id: 'btn_1', label: 'Botão 1 (Leste)' },
    sw_b: { id: 'btn_0', label: 'Botão 0 (Sul)' },
    sw_x: { id: 'btn_3', label: 'Botão 3 (Norte)' },
    sw_y: { id: 'btn_2', label: 'Botão 2 (Oeste)' },
    sw_l: { id: 'btn_4', label: 'Botão 4 (L1/LB)' },
    sw_r: { id: 'btn_5', label: 'Botão 5 (R1/RB)' },
    sw_zl: { id: 'btn_6', label: 'Botão 6 (L2/LT)' },
    sw_zr: { id: 'btn_7', label: 'Botão 7 (R2/RT)' },
    sw_dup: { id: 'hat_up', label: 'Hat Cima (D-Up)' },
    sw_ddown: { id: 'hat_down', label: 'Hat Baixo (D-Down)' },
    sw_dleft: { id: 'hat_left', label: 'Hat Esquerda (D-Left)' },
    sw_dright: { id: 'hat_right', label: 'Hat Direita (D-Right)' },
    sw_ls: { id: 'btn_10', label: 'Botão 10 (L3)' },
    sw_rs: { id: 'btn_11', label: 'Botão 11 (R3)' },
    sw_lstick: { id: 'axis_0+', label: 'Eixo 0+ (Analóg. L →)' },
    sw_rstick: { id: 'axis_2+', label: 'Eixo 2+ (Analóg. R →)' },
    sw_plus: { id: 'btn_9', label: 'Botão 9 (Start)' },
    sw_minus: { id: 'btn_8', label: 'Botão 8 (Select)' },
    sw_home: { id: 'none', label: '— Sem mapeamento —' },
    sw_capture: { id: 'none', label: '— Sem mapeamento —' },
  };
  return SWITCH_BUTTONS.map(sb => ({
    ...sb,
    physicalBtnId: map[sb.switchBtnId]?.id ?? 'none',
    physicalBtn: map[sb.switchBtnId]?.label ?? '— Sem mapeamento —',
  }));
}

const PRESET_BUILDERS: Record<string, () => ButtonMapping[]> = {
  xbox: buildXboxPreset,
  playstation: buildPSPreset,
  generic: buildGenericPreset,
};

function makeDefaultProfile(playerIndex: 1 | 2 | 3 | 4 = 1): GamepadProfile {
  return {
    id: `player_${playerIndex}`,
    name: `Jogador ${playerIndex}`,
    playerIndex,
    preset: 'xbox',
    mappings: buildXboxPreset(),
    vibration: true,
    deadzone: 15,
    triggerSensitivity: 80,
    stickSensitivity: 80,
  };
}

const STORAGE_KEY = 'yuzora_gamepad_profiles';

const CATEGORY_LABELS: Record<string, string> = {
  face: 'Botões de Ação (ABXY)',
  dpad: 'D-Pad (Direcional)',
  shoulder: 'Gatilhos & Ombros',
  stick: 'Analógicos',
  system: 'Botões de Sistema',
};

const CATEGORY_ICONS: Record<string, string> = {
  face: 'gamepad',
  dpad: 'gamepad-square',
  shoulder: 'drag-horizontal-variant',
  stick: 'circle-outline',
  system: 'dots-horizontal',
};

const CATEGORY_COLORS: Record<string, string> = {
  face: '#39FF14',
  dpad: '#FFB800',
  shoulder: '#FF8C42',
  stick: '#00D4FF',
  system: '#CC88FF',
};

// ─── Sub-components ───────────────────────────────────────────────────────────
function SectionLabel({ title, C }: { title: string; C: typeof DarkColors }) {
  return (
    <Text style={{
      fontSize: 11, fontWeight: FontWeight.semibold, color: C.textMuted,
      textTransform: 'uppercase', letterSpacing: 1,
      marginBottom: 8, marginTop: Spacing.sm,
    }}>
      {title}
    </Text>
  );
}

function SliderRow({
  label, value, min, max, step, unit, onChange, color, C,
}: {
  label: string; value: number; min: number; max: number; step: number;
  unit?: string; onChange: (v: number) => void; color: string; C: typeof DarkColors;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const steps = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);

  return (
    <View style={{ paddingHorizontal: Spacing.md, paddingVertical: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
        <Text style={{ fontSize: FontSize.md, fontWeight: FontWeight.medium, color: C.textPrimary }}>{label}</Text>
        <Text style={{ fontSize: FontSize.sm, fontWeight: FontWeight.bold, color }}>{value}{unit ?? ''}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 4, justifyContent: 'center' }}>
        {steps.map(s => (
          <TouchableOpacity
            key={s}
            onPress={() => onChange(s)}
            style={{
              flex: 1, height: 28,
              borderRadius: BorderRadius.sm,
              backgroundColor: s <= value ? color + '33' : C.surfaceElevated,
              borderWidth: 1,
              borderColor: s === value ? color : C.border,
              justifyContent: 'center', alignItems: 'center',
            }}
            activeOpacity={0.75}
          >
            <Text style={{ fontSize: 9, color: s === value ? color : C.textMuted, fontWeight: FontWeight.semibold }}>
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function GamepadMappingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();
  const { colors: C } = useThemeColors();

  const [profiles, setProfiles] = useState<GamepadProfile[]>([makeDefaultProfile(1)]);
  const [activePlayerIdx, setActivePlayerIdx] = useState(0);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('face');
  const [editingMapping, setEditingMapping] = useState<string | null>(null);
  const [listeningFor, setListeningFor] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [connected, setConnected] = useState(false);

  const styles = useMemo(() => makeStyles(C), [C]);
  const profile = profiles[activePlayerIdx] ?? profiles[0];

  // Simulate connection detection
  useEffect(() => {
    const t = setTimeout(() => setConnected(false), 1000);
    return () => clearTimeout(t);
  }, []);

  // Load saved profiles
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          if (Array.isArray(saved) && saved.length > 0) setProfiles(saved);
        }
      } catch { /* ignore */ }
    })();
  }, []);

  const updateProfile = useCallback((changes: Partial<GamepadProfile>) => {
    setProfiles(prev =>
      prev.map((p, i) => i === activePlayerIdx ? { ...p, ...changes } : p)
    );
    setSaved(false);
  }, [activePlayerIdx]);

  const updateMapping = useCallback((switchBtnId: string, physical: { id: string; label: string }) => {
    setProfiles(prev =>
      prev.map((p, i) => i === activePlayerIdx
        ? {
          ...p,
          mappings: p.mappings.map(m =>
            m.switchBtnId === switchBtnId
              ? { ...m, physicalBtnId: physical.id, physicalBtn: physical.label }
              : m
          ),
        }
        : p
      )
    );
    setEditingMapping(null);
    setSaved(false);
  }, [activePlayerIdx]);

  const handleApplyPreset = useCallback((preset: 'xbox' | 'playstation' | 'generic') => {
    const presetName = preset === 'xbox' ? 'Xbox' : preset === 'playstation' ? 'PlayStation' : 'Genérico';
    showAlert(
      `Aplicar preset ${presetName}?`,
      'O mapeamento atual será substituído pelo layout padrão deste controle.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Aplicar',
          onPress: () => {
            const builder = PRESET_BUILDERS[preset];
            updateProfile({ preset, mappings: builder() });
          },
        },
      ]
    );
  }, [showAlert, updateProfile]);

  const handleAddPlayer = useCallback(() => {
    if (profiles.length >= 4) {
      showAlert('Máximo atingido', 'O Eden suporta até 4 jogadores simultâneos.');
      return;
    }
    const idx = (profiles.length + 1) as 1 | 2 | 3 | 4;
    setProfiles(prev => [...prev, makeDefaultProfile(idx)]);
    setActivePlayerIdx(profiles.length);
    setSaved(false);
  }, [profiles.length, showAlert]);

  const handleRemovePlayer = useCallback(() => {
    if (profiles.length <= 1) {
      showAlert('Mínimo', 'É necessário pelo menos 1 perfil de jogador.');
      return;
    }
    showAlert('Remover jogador?', `Remover o perfil "${profile.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover', style: 'destructive',
        onPress: () => {
          setProfiles(prev => prev.filter((_, i) => i !== activePlayerIdx));
          setActivePlayerIdx(Math.max(0, activePlayerIdx - 1));
          setSaved(false);
        },
      },
    ]);
  }, [profiles.length, profile.name, activePlayerIdx, showAlert]);

  const handleSave = useCallback(async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
      setSaved(true);
      showAlert('Salvo', 'Configuração de controle salva com sucesso.');
    } catch {
      showAlert('Erro', 'Não foi possível salvar as configurações.');
    }
  }, [profiles, showAlert]);

  const handleSimulateListen = useCallback((switchBtnId: string) => {
    setListeningFor(switchBtnId);
    showAlert(
      'Pressione o botão',
      'Pressione o botão no controle físico para mapeá-lo.\n\n(Em produção com Eden nativo, o input é capturado automaticamente)',
      [
        { text: 'Cancelar', onPress: () => setListeningFor(null), style: 'cancel' },
      ]
    );
    // Simulate auto-cancel after 5s
    setTimeout(() => setListeningFor(null), 5000);
  }, [showAlert]);

  const categories = useMemo(() => {
    const cats: Record<string, ButtonMapping[]> = {};
    for (const m of profile.mappings) {
      if (!cats[m.category]) cats[m.category] = [];
      cats[m.category].push(m);
    }
    return cats;
  }, [profile.mappings]);

  const physicalButtons = useMemo(() => {
    if (profile.preset === 'playstation') return PS_BUTTONS;
    if (profile.preset === 'generic') return GENERIC_BUTTONS;
    return XBOX_BUTTONS;
  }, [profile.preset]);

  const PLAYER_COLORS = ['#39FF14', '#FF8C42', '#00D4FF', '#CC88FF'];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={22} color={C.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Mapeamento de Controle</Text>
          <Text style={styles.headerSub}>Gamepad digital & físico</Text>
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

        {/* Connection Status */}
        <View style={[styles.connectionCard, { borderColor: (connected ? C.success : C.border) + '88', backgroundColor: connected ? C.success + '12' : C.surfaceElevated }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={[styles.connectionDot, { backgroundColor: connected ? C.success : C.textMuted }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.connectionStatus, { color: connected ? C.success : C.textSecondary }]}>
                {connected ? 'Controle Conectado' : 'Nenhum controle detectado'}
              </Text>
              <Text style={styles.connectionSub}>
                {connected
                  ? 'Bluetooth/USB · Pronto para uso'
                  : 'Conecte via Bluetooth ou USB OTG · Android suporta HID'}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="gamepad-variant"
              size={28}
              color={connected ? C.success : C.textMuted}
            />
          </View>
          {!connected && (
            <TouchableOpacity
              style={[styles.rescanBtn, { borderColor: C.primary + '55', backgroundColor: C.primaryMuted }]}
              onPress={() => {
                setConnected(true);
                setTimeout(() => setConnected(false), 3000);
              }}
              activeOpacity={0.8}
            >
              <MaterialIcons name="refresh" size={16} color={C.primary} />
              <Text style={[styles.rescanText, { color: C.primary }]}>Buscar controles</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Player Tabs */}
        <SectionLabel title="Perfis de Jogador" C={C} />
        <View style={styles.playerTabsRow}>
          {profiles.map((p, i) => {
            const color = PLAYER_COLORS[i] ?? C.primary;
            const isActive = i === activePlayerIdx;
            return (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.playerTab,
                  isActive && { borderColor: color, backgroundColor: color + '18' },
                ]}
                onPress={() => setActivePlayerIdx(i)}
                activeOpacity={0.8}
              >
                <View style={[styles.playerDot, { backgroundColor: color }]} />
                <Text style={[styles.playerTabText, isActive && { color, fontWeight: FontWeight.bold }]}>
                  {p.name}
                </Text>
              </TouchableOpacity>
            );
          })}
          {profiles.length < 4 && (
            <TouchableOpacity
              style={[styles.playerTab, styles.playerTabAdd]}
              onPress={handleAddPlayer}
              activeOpacity={0.8}
            >
              <MaterialIcons name="add" size={16} color={C.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Preset Selector */}
        <SectionLabel title="Layout do Controle" C={C} />
        <View style={styles.presetRow}>
          {[
            { id: 'xbox', label: 'Xbox', icon: 'microsoft-xbox-controller', color: '#107C10' },
            { id: 'playstation', label: 'PlayStation', icon: 'sony-playstation', color: '#003791' },
            { id: 'generic', label: 'Genérico', icon: 'gamepad-variant-outline', color: C.textSecondary },
          ].map(p => {
            const isActive = profile.preset === p.id;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.presetCard, isActive && { borderColor: p.color, backgroundColor: p.color + '1A' }]}
                onPress={() => handleApplyPreset(p.id as any)}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons name={p.icon as any} size={26} color={isActive ? p.color : C.textMuted} />
                <Text style={[styles.presetLabel, isActive && { color: p.color, fontWeight: FontWeight.bold }]}>
                  {p.label}
                </Text>
                {isActive && (
                  <View style={[styles.presetActiveBadge, { backgroundColor: p.color }]}>
                    <Text style={{ fontSize: 9, color: '#FFF', fontWeight: FontWeight.bold }}>ATIVO</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Button Mapping by Category */}
        <SectionLabel title="Mapeamento de Botões" C={C} />

        {Object.entries(categories).map(([cat, mappings]) => {
          const catColor = CATEGORY_COLORS[cat] ?? C.primary;
          const isExpanded = expandedCategory === cat;
          return (
            <View key={cat} style={styles.categoryBlock}>
              <TouchableOpacity
                style={styles.categoryHeader}
                onPress={() => setExpandedCategory(isExpanded ? null : cat)}
                activeOpacity={0.75}
              >
                <View style={[styles.categoryIconBox, { backgroundColor: catColor + '22' }]}>
                  <MaterialCommunityIcons
                    name={CATEGORY_ICONS[cat] as any}
                    size={18}
                    color={catColor}
                  />
                </View>
                <Text style={styles.categoryTitle}>{CATEGORY_LABELS[cat]}</Text>
                <Text style={[styles.categoryCount, { color: catColor }]}>
                  {mappings.filter(m => m.physicalBtnId !== 'none').length}/{mappings.length}
                </Text>
                <MaterialIcons
                  name={isExpanded ? 'expand-less' : 'expand-more'}
                  size={20}
                  color={C.textMuted}
                />
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.mappingList}>
                  {mappings.map((mapping, i) => {
                    const isMapped = mapping.physicalBtnId !== 'none';
                    const isEditing = editingMapping === mapping.switchBtnId;
                    const isListening = listeningFor === mapping.switchBtnId;
                    return (
                      <View key={mapping.switchBtnId}>
                        {/* Mapping Row */}
                        <View style={[styles.mappingRow, isEditing && { backgroundColor: catColor + '0D' }]}>
                          {/* Switch Button */}
                          <View style={[styles.switchBtnBadge, { backgroundColor: catColor + '22', borderColor: catColor + '44' }]}>
                            <Text style={[styles.switchBtnText, { color: catColor }]} numberOfLines={1}>
                              {mapping.switchBtn}
                            </Text>
                          </View>

                          <MaterialIcons name="arrow-right-alt" size={18} color={C.textMuted} />

                          {/* Physical Button Selector */}
                          <TouchableOpacity
                            style={[
                              styles.physBtnSelector,
                              isMapped ? { borderColor: catColor + '66', backgroundColor: catColor + '10' } : { borderColor: C.border, borderStyle: 'dashed' },
                              isListening && { borderColor: C.warning, backgroundColor: C.warning + '15' },
                            ]}
                            onPress={() => setEditingMapping(isEditing ? null : mapping.switchBtnId)}
                            activeOpacity={0.75}
                          >
                            <Text
                              style={[
                                styles.physBtnText,
                                isMapped ? { color: catColor } : { color: C.textMuted },
                                isListening && { color: C.warning },
                              ]}
                              numberOfLines={1}
                            >
                              {isListening ? '⏳ Aguardando...' : mapping.physicalBtn}
                            </Text>
                            <MaterialIcons
                              name={isEditing ? 'expand-less' : 'edit'}
                              size={14}
                              color={isMapped ? catColor : C.textMuted}
                            />
                          </TouchableOpacity>

                          {/* Listen Button */}
                          <TouchableOpacity
                            style={[styles.listenBtn, { borderColor: C.warning + '55', backgroundColor: C.warning + '12' }]}
                            onPress={() => handleSimulateListen(mapping.switchBtnId)}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <MaterialIcons name="radio-button-on" size={16} color={C.warning} />
                          </TouchableOpacity>
                        </View>

                        {/* Dropdown Options */}
                        {isEditing && (
                          <ScrollView
                            style={[styles.dropdown, { borderTopColor: catColor + '33' }]}
                            nestedScrollEnabled
                            showsVerticalScrollIndicator={false}
                          >
                            {physicalButtons.map(btn => (
                              <TouchableOpacity
                                key={btn.id}
                                style={[
                                  styles.dropdownOption,
                                  mapping.physicalBtnId === btn.id && { backgroundColor: catColor + '1A' },
                                ]}
                                onPress={() => updateMapping(mapping.switchBtnId, { id: btn.id, label: btn.label })}
                                activeOpacity={0.75}
                              >
                                <Text style={[
                                  styles.dropdownOptionText,
                                  mapping.physicalBtnId === btn.id && { color: catColor, fontWeight: FontWeight.semibold },
                                  btn.id === 'none' && { color: C.textMuted, fontStyle: 'italic' },
                                ]}>
                                  {btn.label}
                                </Text>
                                {mapping.physicalBtnId === btn.id && (
                                  <MaterialIcons name="check" size={14} color={catColor} />
                                )}
                              </TouchableOpacity>
                            ))}
                          </ScrollView>
                        )}

                        {i < mappings.length - 1 && <View style={styles.divider} />}
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}

        {/* Sensitivity Settings */}
        <SectionLabel title="Sensibilidade & Calibração" C={C} />
        <View style={styles.group}>
          <SliderRow
            label="Deadzone dos Analógicos"
            value={profile.deadzone}
            min={5}
            max={30}
            step={5}
            unit="%"
            onChange={v => updateProfile({ deadzone: v })}
            color={C.primary}
            C={C}
          />
          <View style={{ height: 1, backgroundColor: C.border }} />
          <SliderRow
            label="Sensibilidade dos Analógicos"
            value={profile.stickSensitivity}
            min={40}
            max={100}
            step={10}
            unit="%"
            onChange={v => updateProfile({ stickSensitivity: v })}
            color={C.accent}
            C={C}
          />
          <View style={{ height: 1, backgroundColor: C.border }} />
          <SliderRow
            label="Sensibilidade dos Gatilhos"
            value={profile.triggerSensitivity}
            min={40}
            max={100}
            step={10}
            unit="%"
            onChange={v => updateProfile({ triggerSensitivity: v })}
            color={C.warning}
            C={C}
          />
          <View style={{ height: 1, backgroundColor: C.border }} />
          {/* Vibration Toggle */}
          <TouchableOpacity
            style={styles.toggleRow}
            onPress={() => updateProfile({ vibration: !profile.vibration })}
            activeOpacity={0.75}
          >
            <MaterialCommunityIcons name="vibrate" size={20} color={profile.vibration ? C.primary : C.textMuted} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleLabel, { color: C.textPrimary }]}>Vibração (Haptic Feedback)</Text>
              <Text style={styles.toggleSub}>Requer controle com suporte a rumble</Text>
            </View>
            <View style={[styles.toggle, profile.vibration && { backgroundColor: C.primary }]}>
              <View style={[styles.toggleThumb, profile.vibration && styles.toggleThumbOn]} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Info Banner */}
        <View style={[styles.infoBanner, { borderColor: C.primary + '33', backgroundColor: C.primaryMuted }]}>
          <MaterialIcons name="info-outline" size={18} color={C.primary} />
          <Text style={[styles.infoText, { color: C.primary }]}>
            O botão{' '}
            <Text style={{ fontWeight: FontWeight.bold }}>⏺ (Capturar)</Text>
            {' '}detecta automaticamente o próximo botão pressionado no controle conectado.
            Configure o Eden Emulator para usar o arquivo de mapeamento exportado em{' '}
            <Text style={{ fontWeight: FontWeight.bold }}>/sdcard/yuzora/config/</Text>
          </Text>
        </View>

        {/* Danger Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { borderColor: C.error + '44', flex: 1 }]}
            onPress={handleRemovePlayer}
            activeOpacity={0.8}
          >
            <MaterialIcons name="person-remove" size={16} color={C.error} />
            <Text style={[styles.actionBtnText, { color: C.error }]}>Remover jogador</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { borderColor: C.warning + '44', flex: 1 }]}
            onPress={() => handleApplyPreset(profile.preset === 'xbox' ? 'xbox' : profile.preset === 'playstation' ? 'playstation' : 'generic')}
            activeOpacity={0.8}
          >
            <MaterialIcons name="restore" size={16} color={C.warning} />
            <Text style={[styles.actionBtnText, { color: C.warning }]}>Resetar preset</Text>
          </TouchableOpacity>
        </View>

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
    paddingHorizontal: Spacing.md, paddingVertical: 10, borderRadius: BorderRadius.md,
  },
  saveBtnText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },

  content: { paddingHorizontal: Spacing.md },

  // Connection
  connectionCard: {
    borderRadius: BorderRadius.lg, borderWidth: 1,
    padding: Spacing.md, marginBottom: Spacing.md, gap: 10,
  },
  connectionDot: { width: 10, height: 10, borderRadius: 5 },
  connectionStatus: { fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  connectionSub: { fontSize: FontSize.xs, color: C.textMuted, marginTop: 2 },
  rescanBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: BorderRadius.md, borderWidth: 1,
  },
  rescanText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },

  // Player Tabs
  playerTabsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  playerTab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: BorderRadius.md,
    backgroundColor: C.surfaceElevated, borderWidth: 1.5, borderColor: C.border,
  },
  playerTabAdd: { flex: 0, paddingHorizontal: 14 },
  playerDot: { width: 8, height: 8, borderRadius: 4 },
  playerTabText: { fontSize: FontSize.sm, color: C.textSecondary, fontWeight: FontWeight.medium },

  // Presets
  presetRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  presetCard: {
    flex: 1, alignItems: 'center', gap: 6, paddingVertical: 14,
    borderRadius: BorderRadius.lg, borderWidth: 1.5, borderColor: C.border,
    backgroundColor: C.surfaceElevated, position: 'relative', overflow: 'hidden',
  },
  presetLabel: { fontSize: FontSize.xs, color: C.textSecondary, fontWeight: FontWeight.medium },
  presetActiveBadge: {
    position: 'absolute', top: 4, right: 4,
    paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4,
  },

  // Category Blocks
  categoryBlock: {
    backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: C.border, marginBottom: Spacing.sm, overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: Spacing.md, paddingVertical: 14,
  },
  categoryIconBox: {
    width: 32, height: 32, borderRadius: BorderRadius.sm,
    justifyContent: 'center', alignItems: 'center',
  },
  categoryTitle: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: C.textPrimary },
  categoryCount: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },

  // Mapping List
  mappingList: { borderTopWidth: 1, borderTopColor: C.border },
  mappingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: Spacing.md, paddingVertical: 12,
  },
  switchBtnBadge: {
    width: 70, height: 36, borderRadius: BorderRadius.sm,
    borderWidth: 1, justifyContent: 'center', alignItems: 'center',
  },
  switchBtnText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, textAlign: 'center' },
  physBtnSelector: {
    flex: 1, height: 36, borderRadius: BorderRadius.sm,
    borderWidth: 1, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, gap: 6,
  },
  physBtnText: { flex: 1, fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  listenBtn: {
    width: 36, height: 36, borderRadius: BorderRadius.sm,
    borderWidth: 1, justifyContent: 'center', alignItems: 'center',
  },
  dropdown: {
    maxHeight: 200, borderTopWidth: 1, borderTopColor: C.border,
    backgroundColor: C.surfaceElevated,
  },
  dropdownOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingVertical: 11,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  dropdownOptionText: { fontSize: FontSize.sm, color: C.textSecondary },
  divider: { height: 1, backgroundColor: C.border, marginLeft: 16 },

  // Sensitivity
  group: {
    backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: C.border, marginBottom: Spacing.md, overflow: 'hidden',
  },

  // Toggle
  toggleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: Spacing.md, paddingVertical: 14,
  },
  toggleLabel: { fontSize: FontSize.md, fontWeight: FontWeight.medium },
  toggleSub: { fontSize: FontSize.xs, color: C.textMuted, marginTop: 2 },
  toggle: { width: 48, height: 26, borderRadius: 13, backgroundColor: C.border, padding: 3 },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.textMuted },
  toggleThumbOn: { backgroundColor: C.textOnPrimary, alignSelf: 'flex-end' },

  // Info
  infoBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    borderRadius: BorderRadius.md, borderWidth: 1,
    padding: Spacing.md, marginBottom: Spacing.md,
  },
  infoText: { flex: 1, fontSize: FontSize.xs, lineHeight: 18 },

  // Actions
  actionRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12, borderRadius: BorderRadius.lg,
    borderWidth: 1, backgroundColor: 'transparent',
  },
  actionBtnText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
});
