import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HistItem, useCalc } from "@/context/CalcContext";
import { useColors } from "@/hooks/useColors";

function HistCard({ item, onLoad }: { item: HistItem; onLoad: () => void }) {
  const colors = useColors();
  const isGold = item.linha === "gold";
  const accent = isGold ? ((colors as Record<string, string>).gold ?? "#D4AF37") : colors.primary;
  const date = new Date(item.quando);
  const dateStr = date.toLocaleDateString("pt-BR");
  const timeStr = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const totalBarras = item.rows.reduce((s, r) => s + r.barras, 0);
  const totalKg = item.rows.reduce((s, r) => s + r.kg, 0);

  return (
    <Pressable
      style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onLoad(); }}
    >
      <View style={s.cardTop}>
        <View style={[s.badge, { backgroundColor: accent + "22", borderColor: accent + "44" }]}>
          <Text style={[s.badgeText, { color: accent }]}>{item.linha === "suprema" ? "Suprema" : "Gold"}</Text>
        </View>
        <Text style={[s.dateText, { color: colors.mutedForeground }]}>{dateStr} {timeStr}</Text>
      </View>
      <Text style={[s.modelText, { color: colors.foreground }]} numberOfLines={1}>{item.modelo}</Text>
      <View style={s.dimRow}>
        <View style={s.dimBadge}>
          <Text style={[s.dimLabel, { color: colors.mutedForeground }]}>L</Text>
          <Text style={[s.dimValue, { color: colors.foreground }]}>{item.L}</Text>
        </View>
        <Text style={[s.dimSep, { color: colors.mutedForeground }]}>×</Text>
        <View style={s.dimBadge}>
          <Text style={[s.dimLabel, { color: colors.mutedForeground }]}>A</Text>
          <Text style={[s.dimValue, { color: colors.foreground }]}>{item.A}</Text>
        </View>
        <Text style={[s.dimSep, { color: colors.mutedForeground }]}>·</Text>
        <View style={s.dimBadge}>
          <Text style={[s.dimLabel, { color: colors.mutedForeground }]}>Qtd</Text>
          <Text style={[s.dimValue, { color: colors.foreground }]}>{item.qtd}</Text>
        </View>
      </View>
      <View style={s.statsRow}>
        <Text style={[s.statsText, { color: colors.mutedForeground }]}>
          {totalBarras} barras · {totalKg.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
        </Text>
        <View style={[s.loadBtn, { backgroundColor: accent + "18" }]}>
          <Feather name="arrow-up-right" size={14} color={accent} />
          <Text style={[s.loadBtnText, { color: accent }]}>Carregar</Text>
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  dateText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  modelText: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  dimRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 },
  dimBadge: { flexDirection: "row", gap: 3, alignItems: "baseline" },
  dimLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  dimValue: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  dimSep: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statsText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  loadBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  loadBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});

export default function HistoricoScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { history, loadFromHistory, clearHistory } = useCalc();
  const router = useRouter();

  const handleLoad = (item: HistItem) => {
    loadFromHistory(item);
    router.push("/(tabs)/");
  };

  const handleClear = () => {
    Alert.alert("Limpar histórico", "Deseja apagar todos os cálculos salvos?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Apagar", style: "destructive", onPress: () => { clearHistory(); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } },
    ]);
  };

  const pageStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: isWeb ? 67 : insets.top + 16,
      paddingHorizontal: 16, paddingBottom: 12,
      flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end",
    },
    title: { fontSize: 28, fontFamily: "Inter_700Bold", color: colors.foreground },
    clearBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingBottom: 4 },
    clearText: { fontSize: 13, fontFamily: "Inter_500Medium", color: colors.destructive },
    scroll: { flex: 1 },
    content: { paddingHorizontal: 16, paddingBottom: isWeb ? 34 + 80 : insets.bottom + 80 },
    empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
    emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center", paddingHorizontal: 32 },
  });

  return (
    <View style={pageStyles.container}>
      <View style={pageStyles.header}>
        <Text style={pageStyles.title}>Histórico</Text>
        {history.length > 0 && (
          <Pressable style={pageStyles.clearBtn} onPress={handleClear}>
            <Feather name="trash-2" size={14} color={colors.destructive} />
            <Text style={pageStyles.clearText}>Limpar</Text>
          </Pressable>
        )}
      </View>

      {history.length === 0 ? (
        <View style={pageStyles.empty}>
          <Feather name="clock" size={48} color={colors.mutedForeground} />
          <Text style={pageStyles.emptyTitle}>Sem histórico</Text>
          <Text style={pageStyles.emptyText}>Os últimos 10 cálculos aparecerão aqui automaticamente.</Text>
        </View>
      ) : (
        <ScrollView style={pageStyles.scroll} contentContainerStyle={pageStyles.content}>
          {history.map((item) => (
            <HistCard key={item.id} item={item} onLoad={() => handleLoad(item)} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
