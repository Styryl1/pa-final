import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { useJobDetails } from "@/hooks/use-job-details";

const MATERIALS = [
  { id: "m1", label: "Compression fitting 15mm", qty: "2x", icon: "plumbing" },
  { id: "m2", label: "Teflon tape", qty: "1x", icon: "water_drop" },
];

const ACTIVITY = [
  { id: "a1", title: "Technician en route", meta: "Today, 13:45 • System", active: true },
  { id: "a2", title: "Job scheduled", meta: "Yesterday, 16:30 • Planning", active: false },
  { id: "a3", title: "Job created", meta: "Yesterday, 16:15 • Portal", active: false },
];

function formatDateTime(start?: string | null, end?: string | null) {
  if (!start) {
    return "Unscheduled";
  }
  const startDate = new Date(start);
  const startLabel = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(startDate);

  if (!end) {
    return `Today, ${startLabel}`;
  }

  const endDate = new Date(end);
  const endLabel = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(endDate);

  return `Today, ${startLabel} - ${endLabel}`;
}

function StatusChip({ label, tone }: { label: string; tone: "alert" | "info" | "neutral" }) {
  const style =
    tone === "alert" ? styles.chipAlert : tone === "info" ? styles.chipInfo : styles.chipNeutral;
  const textStyle =
    tone === "alert"
      ? styles.chipAlertText
      : tone === "info"
        ? styles.chipInfoText
        : styles.chipNeutralText;
  return (
    <View style={[styles.chip, style]}>
      <Text style={[styles.textXs, styles.textSemiBold, textStyle]}>{label}</Text>
    </View>
  );
}

function Section({
  title,
  icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={styles.sectionCard}>
      <Pressable style={styles.sectionHeader} onPress={() => setOpen((prev) => !prev)}>
        <View style={styles.sectionTitleRow}>
          <MaterialIcon name={icon} size={18} color={COLORS.textMuted} />
          <Text style={[styles.textSm, styles.textSemiBold]}>{title}</Text>
        </View>
        <MaterialIcon
          name="expand_more"
          size={20}
          color={COLORS.textMuted}
          style={[open && styles.sectionChevronOpen]}
        />
      </Pressable>
      {open ? <View style={styles.sectionBody}>{children}</View> : null}
    </View>
  );
}

export default function JobDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const { job } = useJobDetails(params.id);
  const jobId = params.id ?? job.id;

  const statusLabels = useMemo(() => {
    const labels: { label: string; tone: "alert" | "info" | "neutral" }[] = [];
    if (job.priority === "urgent") {
      labels.push({ label: "Urgent", tone: "alert" });
    }
    if (job.status === "scheduled") {
      labels.push({ label: "Scheduled", tone: "info" });
    } else if (job.status === "in_progress") {
      labels.push({ label: "In progress", tone: "info" });
    } else if (job.status === "completed") {
      labels.push({ label: "Completed", tone: "neutral" });
    } else if (job.status === "invoiced") {
      labels.push({ label: "Invoiced", tone: "neutral" });
    } else if (job.status === "cancelled") {
      labels.push({ label: "Cancelled", tone: "neutral" });
    } else {
      labels.push({ label: "Open", tone: "neutral" });
    }
    return labels;
  }, [job.priority, job.status]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <MaterialIcon name="arrow_back" size={22} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Job details: {job.id}</Text>
        <Pressable style={styles.headerButton} onPress={() => router.push(`/jobs/${job.id}/edit`)}>
          <MaterialIcon name="edit" size={20} color={COLORS.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroGlow} />
          <View style={styles.heroTop}>
            <View style={styles.heroChips}>
              {statusLabels.map((chip) => (
                <StatusChip key={chip.label} label={chip.label} tone={chip.tone} />
              ))}
            </View>
            <Text style={styles.heroTitle}>{job.title}</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroRows}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <MaterialIcon name="person" size={20} color={COLORS.text} />
              </View>
              <View style={styles.infoText}>
                <Text style={[styles.textXs, styles.textMuted]}>Customer</Text>
                <Text style={[styles.textSm, styles.textSemiBold]}>{job.customerName}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <MaterialIcon name="location_on" size={20} color={COLORS.text} />
              </View>
              <View style={styles.infoText}>
                <Text style={[styles.textXs, styles.textMuted]}>Address</Text>
                <Text style={[styles.textSm, styles.textSemiBold]}>{job.address}</Text>
              </View>
              <Pressable style={styles.infoAction}>
                <MaterialIcon name="directions" size={20} color="#ffffff" />
              </Pressable>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <MaterialIcon name="event" size={20} color={COLORS.text} />
              </View>
              <View style={styles.infoText}>
                <Text style={[styles.textXs, styles.textMuted]}>Time</Text>
                <Text style={[styles.textSm, styles.textSemiBold]}>
                  {formatDateTime(job.startsAt, job.endsAt)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <Section title="Contact" icon="contact_phone">
          <View style={styles.contactGrid}>
            <Pressable style={styles.contactCard}>
              <View style={styles.contactIconPrimary}>
                <MaterialIcon name="call" size={20} color="#ffffff" />
              </View>
              <Text style={[styles.textSm, styles.textSemiBold]}>Call</Text>
              <Text style={[styles.textXs, styles.textMuted]}>
                {job.customerPhone ?? "06 12345678"}
              </Text>
            </Pressable>
            <Pressable style={styles.contactCard}>
              <View style={styles.contactIconSecondary}>
                <MaterialIcon name="mail" size={20} color={COLORS.text} />
              </View>
              <Text style={[styles.textSm, styles.textSemiBold]}>Email</Text>
              <Text style={[styles.textXs, styles.textMuted]}>
                {job.customerEmail ?? "customer@email.nl"}
              </Text>
            </Pressable>
          </View>
        </Section>

        <Section title="Job description" icon="notes" defaultOpen>
          <Text style={[styles.textSm, styles.textMuted]}>
            {job.description ??
              "Customer reports a serious leak under the bathroom sink. Main valve closed by customer. Please check for damage."}
          </Text>
        </Section>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <MaterialIcon name="inventory_2" size={18} color={COLORS.textMuted} />
              <Text style={[styles.textSm, styles.textSemiBold]}>Materials & photos</Text>
            </View>
          </View>
          <View style={styles.sectionBody}>
            <View style={styles.materialsHeader}>
              <Text style={[styles.textXs, styles.textMuted, styles.uppercase]}>Used</Text>
              <Pressable>
                <Text style={[styles.textXs, styles.textSemiBold, styles.primaryText]}>+ Add</Text>
              </Pressable>
            </View>
            {MATERIALS.map((item) => (
              <View key={item.id} style={styles.materialRow}>
                <View style={styles.materialIcon}>
                  <MaterialIcon name={item.icon} size={16} color={COLORS.text} />
                </View>
                <Text style={[styles.textSm, styles.textSemiBold]}>{item.label}</Text>
                <Text style={[styles.textSm, styles.textSemiBold]}>{item.qty}</Text>
              </View>
            ))}

            <View style={styles.photoHeader}>
              <Text style={[styles.textXs, styles.textMuted, styles.uppercase]}>Attachments</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photoRow}
            >
              <Pressable style={styles.photoAdd}>
                <MaterialIcon name="add_a_photo" size={20} color={COLORS.textMuted} />
                <Text style={[styles.textXs, styles.textMuted]}>Photo</Text>
              </Pressable>
              <View style={styles.photoPlaceholder} />
              <View style={styles.photoPlaceholder} />
            </ScrollView>
          </View>
        </View>

        <Section title="Activity log" icon="history" defaultOpen={false}>
          <View style={styles.activityTimeline}>
            {ACTIVITY.map((item, index) => (
              <View key={item.id} style={styles.activityItem}>
                <View
                  style={[
                    styles.activityDot,
                    item.active ? styles.activityDotActive : styles.activityDotInactive,
                  ]}
                />
                <View style={styles.activityText}>
                  <Text style={[styles.textSm, styles.textSemiBold]}>{item.title}</Text>
                  <Text style={[styles.textXs, styles.textMuted]}>{item.meta}</Text>
                </View>
                {index < ACTIVITY.length - 1 ? <View style={styles.activityLine} /> : null}
              </View>
            ))}
          </View>
        </Section>

        <View style={styles.footerSpacer} />
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: 16 + insets.bottom }]}>
        <View style={styles.bottomBarInner}>
          <Pressable style={styles.bottomButtonSecondary}>
            <MaterialIcon name="chat" size={18} color={COLORS.text} />
            <Text style={[styles.textSm, styles.textSemiBold]}>Message</Text>
          </Pressable>
          <Pressable
            style={styles.bottomButtonPrimary}
            onPress={() =>
              router.push({
                pathname: "/jobs/[id]/active",
                params: { id: jobId },
              })
            }
          >
            <MaterialIcon name="play_arrow" size={18} color="#ffffff" />
            <Text style={[styles.textSm, styles.textSemiBold, styles.textOnPrimary]}>
              Start job
            </Text>
          </Pressable>
        </View>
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
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 140,
    gap: 16,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: "#eef2f7",
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(25,127,230,0.08)",
  },
  heroTop: {
    gap: 8,
  },
  heroChips: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  heroTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.text,
  },
  heroDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
  },
  heroRows: {
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    flex: 1,
    gap: 2,
  },
  infoAction: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipAlert: {
    backgroundColor: "#fee2e2",
  },
  chipInfo: {
    backgroundColor: COLORS.blueSoft,
  },
  chipNeutral: {
    backgroundColor: "#f1f5f9",
  },
  chipAlertText: {
    color: "#dc2626",
  },
  chipInfoText: {
    color: COLORS.primary,
  },
  chipNeutralText: {
    color: COLORS.textMuted,
  },
  textSm: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.text,
  },
  textXs: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.text,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
  },
  textMuted: {
    color: COLORS.textMuted,
  },
  textOnPrimary: {
    color: "#ffffff",
  },
  primaryText: {
    color: COLORS.primary,
  },
  uppercase: {
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#eef2f7",
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#f8fafc",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionChevronOpen: {
    transform: [{ rotate: "180deg" }],
  },
  sectionBody: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  contactGrid: {
    flexDirection: "row",
    gap: 12,
  },
  contactCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f1f5f9",
    gap: 6,
  },
  contactIconPrimary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  contactIconSecondary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
    alignItems: "center",
    justifyContent: "center",
  },
  materialsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  materialRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#f1f5f9",
  },
  materialIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  photoHeader: {
    marginTop: 10,
  },
  photoRow: {
    gap: 10,
  },
  photoAdd: {
    width: 72,
    height: 72,
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: COLORS.divider,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  photoPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 14,
    backgroundColor: "#e2e8f0",
  },
  activityTimeline: {
    gap: 16,
    paddingLeft: 20,
  },
  activityItem: {
    gap: 6,
  },
  activityDot: {
    position: "absolute",
    left: -20,
    top: 4,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  activityDotActive: {
    backgroundColor: COLORS.primary,
  },
  activityDotInactive: {
    backgroundColor: COLORS.dividerDark,
  },
  activityLine: {
    position: "absolute",
    left: -15,
    top: 18,
    width: 2,
    height: 28,
    backgroundColor: COLORS.divider,
  },
  activityText: {
    paddingLeft: 8,
  },
  footerSpacer: {
    height: 8,
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: "rgba(242,242,247,0.94)",
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  bottomBarInner: {
    flexDirection: "row",
    gap: 12,
  },
  bottomButtonSecondary: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  bottomButtonPrimary: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});
