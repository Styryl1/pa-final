import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";

const INTEGRATIONS = [
  {
    id: "moneybird",
    name: "Moneybird",
    status: "Connected",
    statusColor: COLORS.success,
    description: "Invoices, contacts, and journal entries synced.",
    lastSync: "Last sync 12 mins ago",
    actions: ["Manage", "View logs"],
  },
  {
    id: "mollie",
    name: "Mollie",
    status: "Connected",
    statusColor: COLORS.success,
    description: "iDEAL payments and webhooks enabled.",
    lastSync: "Last webhook 4 mins ago",
    actions: ["Manage", "Test webhook"],
  },
];

const WEBHOOKS = [
  {
    id: "mollie-payments",
    title: "Mollie payments",
    endpoint: "/webhooks/mollie",
    status: "Healthy",
    statusColor: COLORS.success,
    lastEvent: "2 mins ago",
  },
  {
    id: "moneybird-invoices",
    title: "Moneybird invoices",
    endpoint: "/webhooks/moneybird",
    status: "Healthy",
    statusColor: COLORS.success,
    lastEvent: "12 mins ago",
  },
  {
    id: "whatsapp",
    title: "WhatsApp messages",
    endpoint: "/webhooks/whatsapp",
    status: "Delayed",
    statusColor: COLORS.danger,
    lastEvent: "42 mins ago",
  },
];

export default function IntegrationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Integrations</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 32 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Connected accounts</Text>
        <Text style={styles.sectionSubtitle}>
          Monitor provider status, syncs, and webhook activity in real time.
        </Text>

        {INTEGRATIONS.map((item) => (
          <View key={item.id} style={styles.integrationCard}>
            <View style={styles.integrationHeader}>
              <View style={styles.integrationIcon}>
                <MaterialIcon name="link" size={20} color={COLORS.primary} />
              </View>
              <View style={styles.integrationText}>
                <Text style={styles.integrationName}>{item.name}</Text>
                <Text style={styles.integrationDescription}>{item.description}</Text>
              </View>
              <View style={[styles.statusPill, { borderColor: item.statusColor }]}>
                <View style={[styles.statusDot, { backgroundColor: item.statusColor }]} />
                <Text style={[styles.statusText, { color: item.statusColor }]}>{item.status}</Text>
              </View>
            </View>
            <View style={styles.integrationFooter}>
              <Text style={styles.integrationMeta}>{item.lastSync}</Text>
              <View style={styles.actionRow}>
                {item.actions.map((action) => (
                  <Pressable key={action} style={styles.actionButton}>
                    <Text style={styles.actionText}>{action}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Webhook health</Text>
        <View style={styles.webhookCard}>
          {WEBHOOKS.map((hook, index) => (
            <View
              key={hook.id}
              style={[styles.webhookRow, index < WEBHOOKS.length - 1 && styles.webhookDivider]}
            >
              <View style={styles.webhookStatus}>
                <View style={[styles.webhookDot, { backgroundColor: hook.statusColor }]} />
              </View>
              <View style={styles.webhookText}>
                <Text style={styles.webhookTitle}>{hook.title}</Text>
                <Text style={styles.webhookMeta}>{hook.endpoint}</Text>
              </View>
              <View style={styles.webhookMetaRight}>
                <Text style={[styles.webhookStatusText, { color: hook.statusColor }]}>
                  {hook.status}
                </Text>
                <Text style={styles.webhookMeta}>{hook.lastEvent}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    backgroundColor: COLORS.background,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.text,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 16,
    color: COLORS.text,
  },
  sectionSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 6,
    marginBottom: 16,
  },
  integrationCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.divider,
    marginBottom: 14,
  },
  integrationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  integrationIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.blueSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  integrationText: {
    flex: 1,
  },
  integrationName: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.text,
  },
  integrationDescription: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
  },
  integrationFooter: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    gap: 12,
  },
  integrationMeta: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
  },
  actionText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
  },
  webhookCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: "hidden",
    marginTop: 12,
  },
  webhookRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  webhookDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  webhookStatus: {
    width: 24,
    alignItems: "center",
  },
  webhookDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  webhookText: {
    flex: 1,
  },
  webhookTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.text,
  },
  webhookMeta: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  webhookMetaRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  webhookStatusText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
  },
});
