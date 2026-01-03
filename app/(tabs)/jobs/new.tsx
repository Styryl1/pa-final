import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";

const URGENCY_OPTIONS = [
  { key: "low", label: "Low" },
  { key: "normal", label: "Normal" },
  { key: "high", label: "High" },
  { key: "urgent", label: "Urgent" },
] as const;

type UrgencyKey = (typeof URGENCY_OPTIONS)[number]["key"];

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

export default function NewJobScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [urgency, setUrgency] = React.useState<UrgencyKey>("normal");

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>New job</Text>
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
              <Text style={[styles.textXs, styles.textMuted]}>Search by name or phone</Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
          </Pressable>
        </Section>

        <Section title="Job details" icon="build">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Job title</Text>
            <TextInput
              placeholder="Leak under sink"
              placeholderTextColor={COLORS.textSoft}
              style={styles.textInput}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Urgency</Text>
            <View style={styles.chipRow}>
              {URGENCY_OPTIONS.map((item) => {
                const isActive = item.key === urgency;
                return (
                  <Pressable
                    key={item.key}
                    style={[styles.chip, isActive ? styles.chipActive : styles.chipIdle]}
                    onPress={() => setUrgency(item.key)}
                  >
                    <Text
                      style={[
                        styles.textXs,
                        styles.textSemiBold,
                        isActive ? styles.chipTextActive : styles.chipTextIdle,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Job description</Text>
            <TextInput
              placeholder="Describe the issue and any key details"
              placeholderTextColor={COLORS.textSoft}
              style={[styles.textInput, styles.textArea]}
              multiline
              textAlignVertical="top"
            />
          </View>
        </Section>

        <Section title="Schedule" icon="event">
          <View style={styles.inlineRow}>
            <Pressable style={styles.inlineCard}>
              <Text style={[styles.textXs, styles.textMuted]}>Date</Text>
              <Text style={[styles.textSm, styles.textSemiBold]}>Today</Text>
            </Pressable>
            <Pressable style={styles.inlineCard}>
              <Text style={[styles.textXs, styles.textMuted]}>Time</Text>
              <Text style={[styles.textSm, styles.textSemiBold]}>14:00 - 15:30</Text>
            </Pressable>
          </View>
        </Section>

        <Section title="Location" icon="location_on">
          <View style={styles.fieldGroup}>
            <Text style={[styles.textXs, styles.textMuted]}>Street + number</Text>
            <TextInput
              placeholder="Kerkstraat 12"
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

        <Section title="Assignment" icon="groups">
          <Pressable style={styles.selectorCard}>
            <View style={styles.avatarSoft}>
              <MaterialIcon name="person" size={20} color={COLORS.textMuted} />
            </View>
            <View style={styles.selectorText}>
              <Text style={[styles.textSm, styles.textSemiBold]}>Assign technician</Text>
              <Text style={[styles.textXs, styles.textMuted]}>Select available teammate</Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={COLORS.textSoft} />
          </Pressable>
        </Section>

        <Section title="Notes" icon="notes">
          <TextInput
            placeholder="Add internal notes for the technician"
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
          <Text style={[styles.textSm, styles.textSemiBold, { color: "#ffffff" }]}>Create job</Text>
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
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
    alignItems: "center",
    justifyContent: "center",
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
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipIdle: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.divider,
  },
  chipTextActive: {
    color: "#ffffff",
  },
  chipTextIdle: {
    color: COLORS.textMuted,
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
