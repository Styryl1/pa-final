import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <MaterialIcon name={icon} size={18} color={COLORS.textMuted} />
          <Text style={[styles.textSm, styles.textSemiBold]}>{title}</Text>
        </View>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

export default function PaymentsSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Payments</Text>
        <Pressable style={styles.headerButton}>
          <MaterialIcon name="more_vert" size={20} color={COLORS.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Section title="Mollie" icon="link">
          <View style={styles.providerCard}>
            <View style={styles.providerIcon}>
              <MaterialIcon name="verified" size={20} color={COLORS.success} />
            </View>
            <View style={styles.providerText}>
              <Text style={[styles.textSm, styles.textSemiBold]}>Connected</Text>
              <Text style={[styles.textXs, styles.textMuted]}>Account: demo@plumbing.nl</Text>
            </View>
            <Pressable style={styles.providerAction}>
              <Text style={[styles.textXs, styles.textSemiBold, { color: COLORS.primary }]}>
                Manage
              </Text>
            </Pressable>
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Profile ID</Text>
            <TextInput
              placeholder="pfl_demo123"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
        </Section>

        <Section title="Payouts" icon="account_balance">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Bank account (IBAN)</Text>
            <TextInput
              placeholder="NL20 INGB 0001234567"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Payout schedule</Text>
            <TextInput
              placeholder="Weekly"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
        </Section>

        <Section title="Invoice preferences" icon="receipt_long">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Default due days</Text>
            <TextInput
              placeholder="14"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
              keyboardType="numeric"
            />
          </View>
        </Section>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
        <Pressable style={styles.footerButtonPrimary}>
          <MaterialIcon name="save" size={18} color="#ffffff" />
          <Text style={[styles.textSm, styles.textSemiBold, { color: "#ffffff" }]}>
            Save changes
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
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
    backgroundColor: COLORS.surface,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: "hidden",
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  providerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: COLORS.cardSoft,
  },
  providerIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "#ecfdf3",
    alignItems: "center",
    justifyContent: "center",
  },
  providerText: {
    flex: 1,
    gap: 2,
  },
  providerAction: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  fieldGroup: {
    gap: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.divider,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: "rgba(255,255,255,0.98)",
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  footerButtonPrimary: {
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  textSm: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.text,
  },
  textXs: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.text,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
  },
  textMuted: {
    color: COLORS.textMuted,
  },
});
