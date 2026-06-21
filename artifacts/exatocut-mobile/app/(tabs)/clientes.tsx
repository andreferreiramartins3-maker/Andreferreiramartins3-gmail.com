import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator, Alert, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ClienteDB, apiFetch } from "@/lib/api";
import { useColors } from "@/hooks/useColors";

function ClienteCard({ cliente, onDelete }: { cliente: ClienteDB; onDelete: () => void }) {
  const colors = useColors();
  return (
    <View style={[cc.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={cc.header}>
        <View style={[cc.avatar, { backgroundColor: colors.primary + "22" }]}>
          <Text style={[cc.avatarText, { color: colors.primary }]}>
            {cliente.nome.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={cc.info}>
          <Text style={[cc.nome, { color: colors.foreground }]} numberOfLines={1}>{cliente.nome}</Text>
          {cliente.telefone ? <Text style={[cc.sub, { color: colors.mutedForeground }]}>{cliente.telefone}</Text> : null}
          {cliente.email ? <Text style={[cc.sub, { color: colors.mutedForeground }]} numberOfLines={1}>{cliente.email}</Text> : null}
        </View>
        <Pressable onPress={onDelete} hitSlop={12}>
          <Feather name="trash-2" size={16} color={colors.mutedForeground} />
        </Pressable>
      </View>
    </View>
  );
}

const cc = StyleSheet.create({
  card: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 8 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18, fontFamily: "Inter_700Bold" },
  info: { flex: 1 },
  nome: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  sub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});

function NovoClienteModal({
  visible, onClose, onSaved,
}: { visible: boolean; onClose: () => void; onSaved: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const reset = () => { setNome(""); setTelefone(""); setEmail(""); setError(""); };

  const handleSave = async () => {
    if (!nome.trim()) { setError("Nome é obrigatório."); return; }
    setSaving(true);
    try {
      await apiFetch("/clientes", { method: "POST", body: JSON.stringify({ nome: nome.trim(), telefone, email }) });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      reset();
      onSaved();
      onClose();
    } catch {
      setError("Erro ao salvar. Verifique a conexão.");
    } finally {
      setSaving(false);
    }
  };

  const ms = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: isWeb ? 67 : insets.top + 16,
      paddingHorizontal: 16, paddingBottom: 16,
      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    title: { fontSize: 18, fontFamily: "Inter_700Bold", color: colors.foreground },
    content: { padding: 16, gap: 14 },
    fieldLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 },
    input: {
      height: 44, borderRadius: colors.radius, borderWidth: 1, borderColor: colors.border,
      paddingHorizontal: 12, fontSize: 15, fontFamily: "Inter_400Regular",
      color: colors.foreground, backgroundColor: colors.input,
    },
    error: { fontSize: 13, fontFamily: "Inter_400Regular", color: colors.destructive },
    saveBtn: {
      height: 50, borderRadius: colors.radius, backgroundColor: colors.primary,
      alignItems: "center", justifyContent: "center", marginTop: 8,
    },
    saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.primaryForeground },
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={ms.container}>
        <View style={ms.header}>
          <Text style={ms.title}>Novo cliente</Text>
          <Pressable onPress={() => { reset(); onClose(); }}>
            <Feather name="x" size={24} color={colors.foreground} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={ms.content} keyboardShouldPersistTaps="handled">
          <View>
            <Text style={ms.fieldLabel}>Nome *</Text>
            <TextInput style={ms.input} value={nome} onChangeText={setNome} placeholder="Nome do cliente" placeholderTextColor={colors.mutedForeground} autoFocus />
          </View>
          <View>
            <Text style={ms.fieldLabel}>Telefone</Text>
            <TextInput style={ms.input} value={telefone} onChangeText={setTelefone} placeholder="(00) 00000-0000" placeholderTextColor={colors.mutedForeground} keyboardType="phone-pad" />
          </View>
          <View>
            <Text style={ms.fieldLabel}>E-mail</Text>
            <TextInput style={ms.input} value={email} onChangeText={setEmail} placeholder="email@exemplo.com" placeholderTextColor={colors.mutedForeground} keyboardType="email-address" autoCapitalize="none" />
          </View>
          {error ? <Text style={ms.error}>{error}</Text> : null}
          <Pressable style={[ms.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator color={colors.primaryForeground} /> : <Text style={ms.saveBtnText}>Salvar cliente</Text>}
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function ClientesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [clientes, setClientes] = useState<ClienteDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<ClienteDB[]>("/clientes");
      setClientes(data);
    } catch {
      setError("Não foi possível carregar os clientes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = (id: number, nome: string) => {
    Alert.alert("Excluir cliente", `Deseja excluir "${nome}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir", style: "destructive", onPress: async () => {
          try {
            await apiFetch(`/clientes/${id}`, { method: "DELETE" });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setClientes((prev) => prev.filter((c) => c.id !== id));
          } catch {
            Alert.alert("Erro", "Não foi possível excluir o cliente.");
          }
        },
      },
    ]);
  };

  const filtered = clientes.filter((c) =>
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    (c.telefone ?? "").includes(search) ||
    (c.email ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const ps = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: isWeb ? 67 : insets.top + 16,
      paddingHorizontal: 16, paddingBottom: 12,
      flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end",
    },
    title: { fontSize: 28, fontFamily: "Inter_700Bold", color: colors.foreground },
    addBtn: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", marginBottom: 2,
    },
    searchContainer: {
      flexDirection: "row", alignItems: "center", gap: 10,
      marginHorizontal: 16, marginBottom: 12,
      backgroundColor: colors.card, borderRadius: colors.radius, borderWidth: 1, borderColor: colors.border,
      paddingHorizontal: 12, height: 44,
    },
    searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground },
    scroll: { flex: 1 },
    content: { paddingHorizontal: 16, paddingBottom: isWeb ? 34 + 80 : insets.bottom + 80 },
    center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingTop: 80 },
    emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center", paddingHorizontal: 32 },
    errorText: { fontSize: 14, fontFamily: "Inter_400Regular", color: colors.destructive, textAlign: "center" },
    retryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: colors.secondary },
    retryText: { fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground },
  });

  return (
    <View style={ps.container}>
      <View style={ps.header}>
        <Text style={ps.title}>Clientes</Text>
        <Pressable style={ps.addBtn} onPress={() => setShowModal(true)}>
          <Feather name="plus" size={20} color={colors.primaryForeground} />
        </Pressable>
      </View>

      <View style={ps.searchContainer}>
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput
          style={ps.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar cliente..."
          placeholderTextColor={colors.mutedForeground}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")}>
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      {loading ? (
        <View style={ps.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : error ? (
        <View style={ps.center}>
          <Feather name="wifi-off" size={48} color={colors.mutedForeground} />
          <Text style={ps.errorText}>{error}</Text>
          <Pressable style={ps.retryBtn} onPress={load}><Text style={ps.retryText}>Tentar novamente</Text></Pressable>
        </View>
      ) : filtered.length === 0 ? (
        <View style={ps.center}>
          <Feather name="users" size={48} color={colors.mutedForeground} />
          <Text style={ps.emptyTitle}>{search ? "Sem resultados" : "Sem clientes"}</Text>
          <Text style={ps.emptyText}>{search ? "Tente outra busca." : "Toque em + para adicionar o primeiro cliente."}</Text>
        </View>
      ) : (
        <ScrollView style={ps.scroll} contentContainerStyle={ps.content}>
          {filtered.map((c) => (
            <ClienteCard key={c.id} cliente={c} onDelete={() => handleDelete(c.id, c.nome)} />
          ))}
        </ScrollView>
      )}

      <NovoClienteModal visible={showModal} onClose={() => setShowModal(false)} onSaved={load} />
    </View>
  );
}
