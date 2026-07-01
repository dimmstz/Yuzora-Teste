import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '@/constants/theme';
import { useEden } from '@/hooks/useEden';
import { useAlert } from '@/template';
import { COMPATIBILITY_LEVELS, PERFORMANCE_PROFILES, RESOLUTION_OPTIONS } from '@/constants/config';

export default function GameDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { games, toggleFavorite, deleteGame, settings } = useEden();
  const { showAlert } = useAlert();

  const game = useMemo(() => games.find(g => g.id === id), [games, id]);

  if (!game) {
    return (
      <View style={[styles.container, styles.centered]}>
        <MaterialIcons name="videogame-asset-off" size={48} color={Colors.textMuted} />
        <Text style={styles.notFoundText}>Jogo não encontrado</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: Colors.primary }}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const compat = COMPATIBILITY_LEVELS[game.compatibility as keyof typeof COMPATIBILITY_LEVELS];
  const hours = Math.floor(game.playTime / 60);
  const mins = game.playTime % 60;

  const handleLaunch = () => {
    showAlert(
      'Iniciar Jogo',
      `Para iniciar "${game.title}", o Eden Emulator nativo deve estar instalado no dispositivo. Este launcher exporta as configurações e abre o Eden automaticamente via Intent Android.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Simular Lançamento',
          onPress: () => showAlert('Eden Iniciado', `Carregando ${game.title} com perfil "${settings.activeProfileId}" e resolução ${settings.resolution}...`),
        },
      ]
    );
  };

  const handleDelete = () => {
    showAlert(
      'Remover da Biblioteca',
      `Remover "${game.title}"? O arquivo ROM não será deletado.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover', style: 'destructive', onPress: () => {
            deleteGame(game.id);
            router.back();
          }
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Hero */}
      <View style={styles.hero}>
        <Image
          source={{ uri: game.coverUrl }}
          style={styles.heroImage}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.heroOverlay} />
        <View style={[styles.heroActions, { paddingTop: insets.top > 0 ? 0 : Spacing.md }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.heroActionRight}>
            <TouchableOpacity style={styles.backBtn} onPress={() => toggleFavorite(game.id)}>
              <Ionicons
                name={game.favorite ? 'heart' : 'heart-outline'}
                size={22}
                color={game.favorite ? Colors.error : Colors.textPrimary}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.backBtn} onPress={handleDelete}>
              <MaterialIcons name="delete-outline" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.heroInfo}>
          <View style={[styles.compatBadge, { backgroundColor: compat.color + '33' }]}>
            <View style={[styles.compatDot, { backgroundColor: compat.color }]} />
            <Text style={[styles.compatText, { color: compat.color }]}>{compat.label}</Text>
            <Text style={styles.compatDesc}>· {compat.desc}</Text>
          </View>
          <Text style={styles.gameTitle}>{game.title}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{game.format.toUpperCase().replace('.', '')}</Text>
            <Text style={styles.statLabel}>Formato</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{game.size}</Text>
            <Text style={styles.statLabel}>Tamanho</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{hours > 0 ? `${hours}h ${mins}m` : `${mins}m`}</Text>
            <Text style={styles.statLabel}>Tempo de Jogo</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{game.lastPlayed ?? 'Nunca'}</Text>
            <Text style={styles.statLabel}>Último Jogo</Text>
          </View>
        </View>

        {/* File Path */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Localização do Arquivo</Text>
          <View style={styles.pathCard}>
            <MaterialIcons name="folder" size={18} color={Colors.textSecondary} />
            <Text style={styles.pathText} numberOfLines={2}>{game.path}</Text>
          </View>
        </View>

        {/* Current Config */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configuração Atual</Text>
          <View style={styles.configGrid}>
            {[
              { label: 'Perfil', value: settings.activeProfileId, icon: 'speed' },
              { label: 'Resolução', value: settings.resolution, icon: 'hd' },
              { label: 'Anti-Aliasing', value: settings.antiAliasing.toUpperCase(), icon: 'blur-on' },
              { label: 'FPS Limit', value: settings.limitFPS === 0 ? 'Ilimitado' : `${settings.limitFPS}fps`, icon: 'timer' },
              { label: 'FSR', value: settings.nvidiaFsrEnabled ? 'Ativado' : 'Desativado', icon: 'auto-fix-high' },
              { label: 'Driver', value: settings.driverId, icon: 'memory' },
            ].map(item => (
              <View key={item.label} style={styles.configItem}>
                <MaterialIcons name={item.icon as any} size={16} color={Colors.primary} />
                <Text style={styles.configLabel}>{item.label}</Text>
                <Text style={styles.configValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Launch Button */}
        <TouchableOpacity style={styles.launchBtn} onPress={handleLaunch} activeOpacity={0.85}>
          <MaterialIcons name="play-arrow" size={28} color={Colors.textOnPrimary} />
          <Text style={styles.launchBtnText}>Iniciar no Eden</Text>
        </TouchableOpacity>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  notFoundText: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
  },
  hero: {
    height: 260,
    overflow: 'hidden',
  },
  heroImage: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  heroActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  heroActionRight: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroInfo: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: Spacing.md,
    right: Spacing.md,
    gap: 8,
  },
  compatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    gap: 5,
  },
  compatDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  compatText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  compatDesc: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  gameTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: FontWeight.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  pathCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: 10,
  },
  pathText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'monospace',
  },
  configGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  configItem: {
    width: '48%',
    backgroundColor: Colors.surfaceCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: 4,
  },
  configLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  configValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  launchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingVertical: 18,
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  launchBtnText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textOnPrimary,
    letterSpacing: 0.5,
  },
});
