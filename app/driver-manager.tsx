import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { requestStoragePermission } from '@/services/permissionsService';
import { Spacing, FontSize, FontWeight, BorderRadius, DarkColors } from '@/constants/theme';
import { useEden } from '@/hooks/useEden';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useAlert } from '@/template';
import { DRIVER_OPTIONS } from '@/constants/config';
import { CustomDriver } from '@/services/storageService';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DriverManagerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, customDrivers, addCustomDriver, removeCustomDriver } = useEden();
  const { showAlert } = useAlert();
  const { colors: C } = useThemeColors();
  const [importing, setImporting] = useState(false);

  const styles = useMemo(() => makeStyles(C), [C]);

  const handleImportDriver = async () => {
    try {
      setImporting(true);

      const granted = await requestStoragePermission();
      if (!granted) {
        showAlert(
          'Permissão Negada',
          'O Yuzora precisa de acesso ao armazenamento para importar drivers.\n\nAcesse Configurações > Apps > Yuzora > Permissões > Armazenamento.',
          [{ text: 'OK', style: 'cancel' }]
        );
        setImporting(false);
        return;
      }

      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) { setImporting(false); return; }

      const asset = result.assets[0];
      const name = asset.name ?? 'driver_custom.so';
      const isValidSO = name.endsWith('.so') || name.endsWith('.so.1');

      if (!isValidSO) {
        showAlert('Formato inválido', 'Apenas arquivos de biblioteca (.so) são suportados como drivers Vulkan customizados.\n\nExemplo: libvulkan_adreno.so');
        setImporting(false);
        return;
      }

      const driver: CustomDriver = {
        id: `custom_${Date.now()}`,
        name: name.replace(/\.so.*$/, ''),
        path: asset.uri,
        size: asset.size ? formatBytes(asset.size) : 'Desconhecido',
        addedAt: new Date().toISOString().split('T')[0],
        version: 'Desconhecida',
      };

      await addCustomDriver(driver);
      showAlert('Driver Importado', `"${driver.name}" foi adicionado com sucesso. Selecione-o abaixo para ativar.`);
    } catch {
      showAlert('Erro', 'Não foi possível importar o driver. Verifique as permissões de armazenamento.');
    } finally {
      setImporting(false);
    }
  };

  const handleActivateDriver = (driverId: string, driverName: string) => {
    updateSettings({ driverId });
    showAlert('Driver Ativado', `"${driverName}" será usado na próxima sessão de jogo.`);
  };

  const handleRemoveDriver = (driver: CustomDriver) => {
    showAlert('Remover Driver', `Remover "${driver.name}" da lista? O arquivo original não será deletado.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover', style: 'destructive',
        onPress: async () => {
          if (settings.driverId === driver.id) await updateSettings({ driverId: 'turnip' });
          await removeCustomDriver(driver.id);
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={22} color={C.textPrimary} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Gerenciar Drivers</Text>
          <Text style={styles.headerSub}>Vulkan · Adreno 619 (Galaxy M23)</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        <View style={styles.infoBanner}>
          <MaterialIcons name="info-outline" size={18} color={C.accent} />
          <Text style={styles.infoText}>
            Drivers Vulkan customizados (.so) permitem melhor compatibilidade e performance no Adreno 619.
            O driver Turnip (Mesa) é recomendado para o Galaxy M23.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.importBtn, importing && styles.importBtnDisabled, { backgroundColor: C.accent }]}
          onPress={handleImportDriver}
          disabled={importing}
          activeOpacity={0.85}
        >
          <MaterialIcons name={importing ? 'hourglass-empty' : 'upload-file'} size={22} color="#FFFFFF" />
          <Text style={styles.importBtnText}>
            {importing ? 'Importando...' : 'Importar Driver do Armazenamento (.so)'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.groupLabel}>Drivers Integrados</Text>
        <View style={styles.driverGroup}>
          {DRIVER_OPTIONS.map((driver, i) => {
            const isActive = settings.driverId === driver.id;
            return (
              <View key={driver.id}>
                <TouchableOpacity
                  style={[styles.driverCard, isActive && { backgroundColor: C.primaryMuted }]}
                  onPress={() => handleActivateDriver(driver.id, driver.name)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.driverIcon, isActive && { backgroundColor: C.primary }]}>
                    <MaterialIcons name="memory" size={22} color={isActive ? C.textOnPrimary : C.primary} />
                  </View>
                  <View style={styles.driverInfo}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Text style={[styles.driverName, isActive && { color: C.primary }]}>{driver.name}</Text>
                      {driver.recommended && (
                        <View style={[styles.recommendedBadge, { backgroundColor: C.primaryMuted, borderColor: C.primary + '66' }]}>
                          <Text style={[styles.recommendedText, { color: C.primary }]}>Recomendado</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.driverDesc}>{driver.description}</Text>
                    <Text style={styles.driverMeta}>Integrado · Sempre disponível</Text>
                  </View>
                  {isActive
                    ? <MaterialIcons name="check-circle" size={22} color={C.primary} />
                    : <MaterialIcons name="radio-button-unchecked" size={22} color={C.border} />}
                </TouchableOpacity>
                {i < DRIVER_OPTIONS.length - 1 && <View style={styles.divider} />}
              </View>
            );
          })}
        </View>

        <Text style={styles.groupLabel}>
          Drivers Importados <Text style={{ color: C.primary }}>({customDrivers.length})</Text>
        </Text>

        {customDrivers.length === 0 ? (
          <View style={styles.emptyDrivers}>
            <MaterialIcons name="download" size={40} color={C.textMuted} />
            <Text style={styles.emptyTitle}>Nenhum driver importado</Text>
            <Text style={styles.emptyDesc}>
              Importe arquivos .so de drivers Vulkan customizados para o Adreno 619{'\n'}
              (ex: Turnip builds da comunidade, drivers de modding)
            </Text>
          </View>
        ) : (
          <View style={styles.driverGroup}>
            {customDrivers.map((driver, i) => {
              const isActive = settings.driverId === driver.id;
              return (
                <View key={driver.id}>
                  <View style={[styles.driverCard, isActive && { backgroundColor: C.primaryMuted }]}>
                    <TouchableOpacity
                      style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}
                      onPress={() => handleActivateDriver(driver.id, driver.name)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.driverIcon, { backgroundColor: C.accentDim }, isActive && { backgroundColor: C.primary }]}>
                        <MaterialIcons name="upload-file" size={22} color={isActive ? C.textOnPrimary : C.accent} />
                      </View>
                      <View style={styles.driverInfo}>
                        <Text style={[styles.driverName, isActive && { color: C.primary }]}>{driver.name}</Text>
                        <Text style={styles.driverDesc}>{driver.size} · Adicionado em {driver.addedAt}</Text>
                        <Text style={styles.driverMeta} numberOfLines={1}>{driver.path}</Text>
                      </View>
                      {isActive
                        ? <MaterialIcons name="check-circle" size={22} color={C.primary} />
                        : <MaterialIcons name="radio-button-unchecked" size={22} color={C.border} />}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => handleRemoveDriver(driver)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <MaterialIcons name="delete-outline" size={20} color={C.error} />
                    </TouchableOpacity>
                  </View>
                  {i < customDrivers.length - 1 && <View style={styles.divider} />}
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>Dicas para Adreno 619</Text>
          {[
            'Turnip Mesa é o driver mais compatível com Eden no Adreno 619',
            'Builds customizados do Turnip podem aumentar FPS em 10–20% em alguns jogos',
            'Baixe builds de confiança: kgsl.mesa, freedreno, ou comunidade Eden',
            'Drivers incompatíveis causam crash imediato — mantenha um backup ativado',
          ].map((tip, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
              <MaterialIcons name="lightbulb-outline" size={14} color={C.primary} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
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
  content: { paddingHorizontal: Spacing.md },
  infoBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: C.accentDim, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: C.accent + '44', padding: Spacing.md, marginBottom: Spacing.md },
  infoText: { flex: 1, fontSize: FontSize.xs, color: C.accent, lineHeight: 18 },
  importBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: BorderRadius.lg, paddingVertical: 15, gap: Spacing.sm, marginBottom: Spacing.lg },
  importBtnDisabled: { opacity: 0.6 },
  importBtnText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: '#FFFFFF' },
  groupLabel: { fontSize: 11, fontWeight: FontWeight.semibold, color: C.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginTop: Spacing.sm },
  driverGroup: { backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: C.border, marginBottom: Spacing.lg, overflow: 'hidden' },
  divider: { height: 1, backgroundColor: C.border },
  driverCard: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, gap: 12 },
  driverIcon: { width: 44, height: 44, borderRadius: BorderRadius.md, backgroundColor: C.primaryMuted, justifyContent: 'center', alignItems: 'center' },
  driverInfo: { flex: 1 },
  driverName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: C.textPrimary },
  recommendedBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full, borderWidth: 1 },
  recommendedText: { fontSize: 10, fontWeight: FontWeight.bold },
  driverDesc: { fontSize: FontSize.xs, color: C.textSecondary, marginTop: 3 },
  driverMeta: { fontSize: 10, color: C.textMuted, marginTop: 2 },
  removeBtn: { padding: 6, borderRadius: BorderRadius.sm, backgroundColor: 'rgba(212,34,34,0.10)' },
  emptyDrivers: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.sm, backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: C.border, marginBottom: Spacing.lg, paddingHorizontal: Spacing.lg },
  emptyTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: C.textSecondary },
  emptyDesc: { fontSize: FontSize.xs, color: C.textMuted, textAlign: 'center', lineHeight: 18 },
  tipsCard: { backgroundColor: C.surfaceCard, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: C.border, padding: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.md },
  tipsTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: C.textSecondary, marginBottom: 4 },
  tipText: { flex: 1, fontSize: FontSize.xs, color: C.textMuted, lineHeight: 17 },
});
