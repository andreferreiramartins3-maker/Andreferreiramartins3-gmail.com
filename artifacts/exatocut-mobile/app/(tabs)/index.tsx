import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCalc } from "@/context/CalcContext";
import { CalcRow, GOLD_MODEL_NAMES, MODEL_NAMES } from "@/data/profileData";
import { useColors } from "@/hooks/useColors";

function Stepper({
  value, onChange, min = 1, max = 99999, step = 10,
}: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number;
}) {
  const colors = useColors();
  const [text, setText] = useState(String(value));
  React.useEffect(() => { setText(String(value)); }, [value]);

  const commit = (raw: string) => {
    const n = parseInt(raw.replace(/\D/g, ""), 10);
    const clamped = isNaN(n) ? min : Math.min(max, Math.max(min, n));
    onChange(clamped);
    setText(String(clamped));
  };

  const s = StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", borderRadius: colors.radius, overflow: "hidden", borderWidth: 1, borderColor: colors.border },
    btn: { width: 40, height: 44, alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary },
    inp: { flex: 1, height: 44, textAlign: "center", color: colors.foreground, fontSize: 16, fontFamily: "Inter_600SemiBold", backgroundColor: colors.input },
  });

  return (
    <View style={s.row}>
      <Pressable style={s.btn} onPress={() => { const v = Math.max(min, value - step); onChange(v); setText(String(v)); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
        <Feather name="minus" size={16} color={colors.mutedForeground} />
      </Pressable>
      <TextInput
        style={s.inp}
        value={text}
        keyboardType="numeric"
        onChangeText={setText}
        onBlur={(e) => commit(e.nativeEvent.text)}
        onSubmitEditing={(e) => commit(e.nativeEvent.text)}
        selectTextOnFocus
      />
      <Pressable style={s.btn} onPress={() => { const v = Math.min(max, value + step); onChange(v); setText(String(v)); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
        <Feather name="plus" size={16} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );
}

function ResultCard({ row }: { row: CalcRow }) {
  const colors = useColors();
  return (
    <View style={[rcStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={rcStyles.header}>
        <Text style={[rcStyles.nome, { color: colors.foreground }]} numberOfLines={1}>{row.nome}</Text>
        <Text style={[rcStyles.codigo, { color: colors.primary }]}>{row.codigo}</Text>
      </View>
      <View style={rcStyles.row}>
        <View style={rcStyles.cell}>
          <Text style={[rcStyles.label, { color: colors.mutedForeground }]}>Medida</Text>
          <Text style={[rcStyles.value, { color: colors.foreground }]}>{Math.round(row.medida)} mm</Text>
        </View>
        <View style={rcStyles.cell}>
          <Text style={[rcStyles.label, { color: colors.mutedForeground }]}>Qtd total</Text>
          <Text style={[rcStyles.value, { color: colors.foreground }]}>{row.qtdTotal}</Text>
        </View>
        <View style={rcStyles.cell}>
          <Text style={[rcStyles.label, { color: colors.mutedForeground }]}>Barras 6m</Text>
          <Text style={[rcStyles.value, { color: colors.foreground }]}>{row.barras}</Text>
        </View>
        <View style={rcStyles.cell}>
          <Text style={[rcStyles.label, { color: colors.mutedForeground }]}>Sobra</Text>
          <Text style={[rcStyles.value, { color: colors.success ?? "#22c55e" }]}>{Math.round(row.sobra)} mm</Text>
        </View>
      </View>
      <Text style={[rcStyles.kg, { color: colors.mutedForeground }]}>
        {row.kg.toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} kg
      </Text>
    </View>
  );
}

const rcStyles = StyleSheet.create({
  card: { borderRadius: 10, borderWidth: 1, padding: 12, marginBottom: 8 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  nome: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  codigo: { fontSize: 12, fontFamily: "Inter_500Medium", marginLeft: 8 },
  row: { flexDirection: "row", gap: 8 },
  cell: { flex: 1 },
  label: { fontSize: 10, fontFamily: "Inter_400Regular", marginBottom: 2 },
  value: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  kg: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 6 },
});

export default function CalcScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { linha, setLinha, modelo, setModelo, L, setL, A, setA, qtd, setQtd, rows, calcHasResult, doCalc } = useCalc();
  const [pickerVisible, setPickerVisible] = useState(false);
  const [calculating, setCalculating] = useState(false);

  const accent = linha === "suprema" ? colors.primary : (colors as Record<string, string>).gold ?? "#D4AF37";
  const accentFg = linha === "suprema" ? colors.primaryForeground : (colors as Record<string, string>).goldForeground ?? "#0A0A0F";

  const handleCalc = () => {
    setCalculating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => { doCalc(); setCalculating(false); }, 100);
  };

  const totalBarras = rows.reduce((s, r) => s + r.barras, 0);
  const totalKg = rows.reduce((s, r) => s + r.kg, 0);
  const totalMm = rows.reduce((s, r) => s + r.medida * r.qtdTotal, 0);

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { flex: 1 },
    content: {
      paddingHorizontal: 16,
      paddingTop: isWeb ? 67 + 16 : insets.top + 16,
      paddingBottom: isWeb ? 34 + 80 : insets.bottom + 80,
    },
    brand: { flexDirection: "row", alignItems: "center", marginBottom: 20, gap: 10 },
    brandIcon: {
      width: 36, height: 36, borderRadius: 8, backgroundColor: accent,
      alignItems: "center", justifyContent: "center",
    },
    brandTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: colors.foreground },
    brandSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
    toggleRow: { flexDirection: "row", backgroundColor: colors.secondary, borderRadius: colors.radius, padding: 3, marginBottom: 16 },
    toggleBtn: { flex: 1, height: 36, borderRadius: colors.radius - 2, alignItems: "center", justifyContent: "center" },
    toggleBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
    section: { marginBottom: 16 },
    label: { fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
    modelBtn: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      backgroundColor: colors.card, borderRadius: colors.radius, borderWidth: 1, borderColor: colors.border,
      paddingHorizontal: 14, paddingVertical: 14,
    },
    modelBtnText: { fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground, flex: 1 },
    dimRow: { flexDirection: "row", gap: 10 },
    dimCell: { flex: 1 },
    calcBtn: {
      height: 52, borderRadius: colors.radius, alignItems: "center", justifyContent: "center",
      backgroundColor: accent, marginTop: 4, marginBottom: 20,
    },
    calcBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: accentFg, letterSpacing: 1 },
    divider: { height: 1, backgroundColor: colors.border, marginBottom: 16 },
    resultHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
    resultTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground },
    summaryCard: {
      borderRadius: colors.radius, borderWidth: 1, borderColor: accent + "44",
      backgroundColor: accent + "11", padding: 14, marginTop: 8,
      flexDirection: "row", justifyContent: "space-between",
    },
    summaryCell: { alignItems: "center" },
    summaryValue: { fontSize: 20, fontFamily: "Inter_700Bold", color: accent },
    summaryLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground, marginTop: 2 },
    pickerContainer: { flex: 1, backgroundColor: colors.background },
    pickerHeader: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      paddingHorizontal: 16, paddingTop: isWeb ? 67 : insets.top + 16, paddingBottom: 16,
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    pickerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground },
    pickerItem: {
      paddingHorizontal: 16, paddingVertical: 14,
      borderBottomWidth: 1, borderBottomColor: colors.border,
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    },
    pickerItemText: { fontSize: 15, fontFamily: "Inter_400Regular", color: colors.foreground },
  });

  return (
    <View style={s.container}>
      <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.brand}>
          <View style={s.brandIcon}>
            <MaterialCommunityIcons name="scissors-cutting" size={20} color={accentFg} />
          </View>
          <View>
            <Text style={s.brandTitle}>ExatoCut 360</Text>
            <Text style={s.brandSub}>Linha {linha === "suprema" ? "Suprema Alcoa" : "Gold"}</Text>
          </View>
        </View>

        <View style={s.toggleRow}>
          {(["suprema", "gold"] as const).map((l) => {
            const active = linha === l;
            const bg = active ? (l === "suprema" ? colors.primary : (colors as Record<string, string>).gold ?? "#D4AF37") : "transparent";
            const fg = active ? (l === "suprema" ? colors.primaryForeground : (colors as Record<string, string>).goldForeground ?? "#0A0A0F") : colors.mutedForeground;
            return (
              <Pressable key={l} style={[s.toggleBtn, { backgroundColor: bg }]} onPress={() => { setLinha(l); Haptics.selectionAsync(); }}>
                <Text style={[s.toggleBtnText, { color: fg }]}>{l === "suprema" ? "Suprema" : "Gold"}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={s.section}>
          <Text style={s.label}>Modelo de esquadria</Text>
          <Pressable style={s.modelBtn} onPress={() => setPickerVisible(true)}>
            <Text style={s.modelBtnText} numberOfLines={1}>{modelo.replace(/^Gold — /, "")}</Text>
            <Feather name="chevron-down" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>

        <View style={s.section}>
          <Text style={s.label}>Dimensões (mm)</Text>
          <View style={s.dimRow}>
            <View style={s.dimCell}>
              <Text style={[s.label, { marginBottom: 4 }]}>Largura — L</Text>
              <Stepper value={L} onChange={setL} min={100} max={6000} step={10} />
            </View>
            <View style={s.dimCell}>
              <Text style={[s.label, { marginBottom: 4 }]}>Altura — A</Text>
              <Stepper value={A} onChange={setA} min={100} max={3000} step={10} />
            </View>
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.label}>Quantidade</Text>
          <View style={{ width: 140 }}>
            <Stepper value={qtd} onChange={setQtd} min={1} max={999} step={1} />
          </View>
        </View>

        <Pressable style={[s.calcBtn, calculating && { opacity: 0.7 }]} onPress={handleCalc} disabled={calculating}>
          {calculating
            ? <ActivityIndicator color={accentFg} />
            : <Text style={s.calcBtnText}>CALCULAR</Text>
          }
        </Pressable>

        {calcHasResult && rows.length > 0 && (
          <>
            <View style={s.divider} />
            <View style={s.resultHeader}>
              <Feather name="list" size={16} color={accent} />
              <Text style={s.resultTitle}>Corte de Perfis</Text>
            </View>

            {rows.map((row, i) => <ResultCard key={i} row={row} />)}

            <View style={s.summaryCard}>
              <View style={s.summaryCell}>
                <Text style={s.summaryValue}>{totalBarras}</Text>
                <Text style={s.summaryLabel}>barras 6m</Text>
              </View>
              <View style={s.summaryCell}>
                <Text style={s.summaryValue}>{totalKg.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</Text>
                <Text style={s.summaryLabel}>kg total</Text>
              </View>
              <View style={s.summaryCell}>
                <Text style={s.summaryValue}>{(totalMm / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</Text>
                <Text style={s.summaryLabel}>metros</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      <Modal visible={pickerVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={s.pickerContainer}>
          <View style={s.pickerHeader}>
            <Text style={s.pickerTitle}>Modelo</Text>
            <Pressable onPress={() => setPickerVisible(false)}>
              <Feather name="x" size={24} color={colors.foreground} />
            </Pressable>
          </View>
          <FlatList
            data={linha === "gold" ? GOLD_MODEL_NAMES : MODEL_NAMES}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <Pressable
                style={[s.pickerItem, item === modelo && { backgroundColor: accent + "18" }]}
                onPress={() => { setModelo(item); setPickerVisible(false); Haptics.selectionAsync(); }}
              >
                <Text style={[s.pickerItemText, item === modelo && { color: accent, fontFamily: "Inter_600SemiBold" }]}>
                  {item.replace(/^Gold — /, "")}
                </Text>
                {item === modelo && <Feather name="check" size={18} color={accent} />}
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}
