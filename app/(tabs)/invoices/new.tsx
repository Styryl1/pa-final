import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";

const LINE_ITEMS = [
  { id: "line-1", title: "Labor (2 hours)", amount: "€150.00" },
  { id: "line-2", title: "Materials & fittings", amount: "€75.00" },
];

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

export default function NewInvoiceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>New invoice</Text>
        <Pressable style={styles.headerButton}>
          <MaterialIcon name="more_vert" size={20} color={COLORS.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 160 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Section title="Customer" icon="person">
          <Pressable style={styles.selectorCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>JD</Text>
            </View>
            <View style={styles.selectorText}>
              <Text style={[styles.textSm, styles.textSemiBold]}>Select customer</Text>
              <Text style={[styles.textXs, styles.textMuted]}>Search by name or job</Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
          </Pressable>
        </Section>

        <Section title="Invoice details" icon="description">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Invoice number</Text>
            <TextInput
              placeholder="INV-1004"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
          <View style={styles.inlineRow}>
            <View style={[styles.inlineCard, styles.inlineInput]}>
              <Text style={[styles.textXs, styles.textMuted]}>Issue date</Text>
              <TextInput
                placeholder="Today"
                placeholderTextColor={COLORS.textSoft}
                style={styles.inlineTextInput}
              />
            </View>
            <View style={[styles.inlineCard, styles.inlineInput]}>
              <Text style={[styles.textXs, styles.textMuted]}>Due date</Text>
              <TextInput
                placeholder="+14 days"
                placeholderTextColor={COLORS.textSoft}
                style={styles.inlineTextInput}
              />
            </View>
          </View>
        </Section>

        <Section title="Line items" icon="list_alt">
          {LINE_ITEMS.map((item) => (
            <View key={item.id} style={styles.lineItem}>
              <View style={styles.lineItemLeft}>
                <Text style={[styles.textSm, styles.textSemiBold]}>{item.title}</Text>
                <Text style={[styles.textXs, styles.textMuted]}>Qty 1 × €75</Text>
              </View>
              <Text style={[styles.textSm, styles.textSemiBold]}>{item.amount}</Text>
            </View>
          ))}
          <Pressable style={styles.addLineItem}>
            <MaterialIcon name="add" size={18} color={COLORS.primary} />
            <Text style={[styles.textSm, styles.textSemiBold, { color: COLORS.primary }]}>
              Add line
            </Text>
          </Pressable>
        </Section>

        <Section title="Notes" icon="notes">
          <TextInput
            placeholder="Add a note that appears on the invoice"
            placeholderTextColor={COLORS.textSoft}
            style={[styles.textInput, styles.textArea]}
            multiline
            textAlignVertical="top"
          />
        </Section>

        <Section title="Payment" icon="payments">
          <View style={styles.selectorCard}>
            <View style={styles.avatarSoft}>
              <MaterialIcon name="link" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.selectorText}>
              <Text style={[styles.textSm, styles.textSemiBold]}>Generate payment link</Text>
              <Text style={[styles.textXs, styles.textMuted]}>
                Mollie iDEAL link for the customer
              </Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
          </View>
        </Section>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
        <Pressable style={styles.footerButtonSecondary}>
          <MaterialIcon name="save" size={18} color={COLORS.text} />
          <Text style={[styles.textSm, styles.textSemiBold]}>Save draft</Text>
        </Pressable>
        <Pressable style={styles.footerButtonPrimary}>
          <MaterialIcon name="send" size={18} color="#ffffff" />
          <Text style={[styles.textSm, styles.textSemiBold, { color: "#ffffff" }]}>
            Send invoice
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
  selectorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: COLORS.cardSoft,
  },
  selectorText: {
    flex: 1,
    gap: 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.blueSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  avatarSoft: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.divider,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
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
  textArea: {
    minHeight: 90,
  },
  inlineRow: {
    flexDirection: "row",
    gap: 10,
  },
  inlineCard: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    gap: 6,
  },
  inlineInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  inlineTextInput: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.text,
    padding: 0,
  },
  lineItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
  },
  lineItemLeft: {
    flex: 1,
    gap: 4,
  },
  addLineItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.divider,
    borderRadius: 12,
    paddingVertical: 10,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: "rgba(255,255,255,0.98)",
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  footerButtonSecondary: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  footerButtonPrimary: {
    flex: 1.4,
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
