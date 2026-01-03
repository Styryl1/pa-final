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

export default function NewCustomerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>New customer</Text>
        <Pressable style={styles.headerButton}>
          <MaterialIcon name="more_vert" size={20} color={COLORS.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 160 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Section title="Customer" icon="person">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Customer name</Text>
            <TextInput
              placeholder="J. van der Berg"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Company (optional)</Text>
            <TextInput
              placeholder="Office Centrum B.V."
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
        </Section>

        <Section title="Contact" icon="contact_phone">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Phone</Text>
            <TextInput
              placeholder="+31 6 12345678"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Email</Text>
            <TextInput
              placeholder="customer@email.nl"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
              keyboardType="email-address"
            />
          </View>
        </Section>

        <Section title="Address" icon="location_on">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Street + number</Text>
            <TextInput
              placeholder="Keizersgracht 12"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
          <View style={styles.inlineRow}>
            <View style={[styles.inlineCard, styles.inlineInput]}>
              <Text style={[styles.textXs, styles.textMuted]}>City</Text>
              <TextInput
                placeholder="Amsterdam"
                placeholderTextColor={COLORS.textSoft}
                style={styles.inlineTextInput}
              />
            </View>
            <View style={[styles.inlineCard, styles.inlineInput]}>
              <Text style={[styles.textXs, styles.textMuted]}>Postal code</Text>
              <TextInput
                placeholder="1015 CR"
                placeholderTextColor={COLORS.textSoft}
                style={styles.inlineTextInput}
              />
            </View>
          </View>
        </Section>

        <Section title="Billing" icon="receipt_long">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>VAT number</Text>
            <TextInput
              placeholder="NL123456789B01"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Payment terms</Text>
            <TextInput
              placeholder="14 days"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
        </Section>

        <Section title="Notes" icon="notes">
          <TextInput
            placeholder="Add preferences, access info, or internal notes"
            placeholderTextColor={COLORS.textSoft}
            style={[styles.textInput, styles.textArea]}
            multiline
            textAlignVertical="top"
          />
        </Section>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: 16 + insets.bottom }]}>
        <Pressable style={styles.footerButtonSecondary}>
          <MaterialIcon name="chat" size={18} color={COLORS.text} />
          <Text style={[styles.textSm, styles.textSemiBold]}>Message</Text>
        </Pressable>
        <Pressable style={styles.footerButtonPrimary}>
          <MaterialIcon name="check" size={18} color="#ffffff" />
          <Text style={[styles.textSm, styles.textSemiBold, { color: "#ffffff" }]}>
            Save customer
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
