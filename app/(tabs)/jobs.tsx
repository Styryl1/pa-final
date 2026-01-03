import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/material-icon";
import { SwipeBlocker } from "@/components/swipe-blocker";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { JobCategory, JobListItem, useJobsList } from "@/hooks/use-jobs-list";

const TAB_OPTIONS: { key: JobCategory; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "scheduled", label: "Scheduled" },
  { key: "completed_invoice", label: "Completed (Invoice)" },
  { key: "unpaid", label: "Unpaid" },
  { key: "paid", label: "Completed (Paid)" },
];

const OPEN_ACTIONS = [
  { icon: "chat_bubble", label: "Message", primary: false },
  { icon: "camera_alt", label: "Photo", primary: false },
  { icon: "near_me", label: "Navigate", primary: true },
  { icon: "more_horiz", label: "More", primary: false },
];

const SCHEDULED_ACTIONS = [
  { icon: "call", label: "Call", primary: false },
  { icon: "calendar_month", label: "Agenda", primary: false },
  { icon: "play_arrow", label: "Start", primary: true },
  { icon: "more_horiz", label: "More", primary: false },
];

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDayLabel(date: Date, today: Date) {
  const key = formatDateKey(date);
  const todayKey = formatDateKey(today);
  const tomorrowKey = formatDateKey(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
  );
  if (key === todayKey) {
    return "Today";
  }
  if (key === tomorrowKey) {
    return "Tomorrow";
  }
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

function formatTime(value?: string | null) {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function splitAddress(address: string) {
  const [line1, ...rest] = address.split(",");
  return {
    line1: line1?.trim() || "Address pending",
    line2: rest.join(",").trim(),
  };
}

function getStatusLabel(job: JobListItem) {
  const status = job.status ?? "open";
  if (status === "unscheduled") {
    return "Open";
  }
  if (status === "scheduled") {
    return "Scheduled";
  }
  if (status === "in_progress") {
    return "In progress";
  }
  if (status === "completed") {
    return "Completed";
  }
  if (status === "invoiced") {
    return "Invoiced";
  }
  if (status === "sent") {
    return "Unpaid";
  }
  if (status === "overdue") {
    return "Overdue";
  }
  if (status === "paid") {
    return "Paid";
  }
  if (status === "cancelled") {
    return "Cancelled";
  }
  return "Open";
}

function getAccentColor(job: JobListItem) {
  if (job.priority === "urgent") {
    return "#ef4444";
  }
  if (job.status === "in_progress") {
    return COLORS.primary;
  }
  if (job.status === "scheduled") {
    return "rgba(25, 127, 230, 0.4)";
  }
  if (job.status === "overdue") {
    return "#f97316";
  }
  if (job.status === "paid") {
    return COLORS.success;
  }
  return COLORS.dividerDark;
}

function getStatusPillStyle(job: JobListItem) {
  if (job.priority === "urgent") {
    return { backgroundColor: "#fef2f2", textColor: "#ef4444" };
  }
  if (job.status === "unscheduled") {
    return { backgroundColor: "#fef3c7", textColor: "#d97706" };
  }
  if (job.status === "in_progress") {
    return { backgroundColor: COLORS.blueSoft, textColor: COLORS.primary };
  }
  if (job.status === "scheduled") {
    return { backgroundColor: "#eef2f7", textColor: COLORS.textMuted };
  }
  if (job.status === "completed") {
    return { backgroundColor: "#f1f5f9", textColor: COLORS.textMuted };
  }
  if (job.status === "invoiced" || job.status === "sent") {
    return { backgroundColor: "#fff7ed", textColor: "#ea580c" };
  }
  if (job.status === "overdue") {
    return { backgroundColor: "#ffedd5", textColor: "#f97316" };
  }
  if (job.status === "paid") {
    return { backgroundColor: "#ecfdf3", textColor: COLORS.success };
  }
  return { backgroundColor: "#f1f5f9", textColor: COLORS.textMuted };
}

function JobCard({
  job,
  actions,
  onPress,
}: {
  job: JobListItem;
  actions: typeof OPEN_ACTIONS;
  onPress: () => void;
}) {
  const timeLabel = formatTime(job.startsAt);
  const address = splitAddress(job.address);
  const statusLabel = getStatusLabel(job);
  const pill = getStatusPillStyle(job);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={[styles.cardAccent, { backgroundColor: getAccentColor(job) }]} />
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <View style={[styles.statusPill, { backgroundColor: pill.backgroundColor }]}>
              <Text style={[styles.textXs, styles.textSemiBold, { color: pill.textColor }]}>
                {statusLabel}
              </Text>
            </View>
            <Text style={[styles.textBase, styles.textSemiBold]}>{job.title}</Text>
          </View>
          <View style={styles.cardTime}>
            <Text style={[styles.textSm, styles.textSemiBold, styles.primaryText]}>
              {timeLabel ?? "—"}
            </Text>
            {timeLabel ? <Text style={[styles.textXs, styles.textMuted]}>Est.</Text> : null}
          </View>
        </View>
        <View style={styles.cardRow}>
          <View style={styles.iconBubble}>
            <MaterialIcon name="person" size={18} color={COLORS.textMuted} />
          </View>
          <View style={styles.cardRowText}>
            <Text style={[styles.textSm, styles.textSemiBold]}>{job.customerName}</Text>
            <Text style={[styles.textXs, styles.textMuted]}>Customer</Text>
          </View>
        </View>
        <View style={styles.cardRow}>
          <View style={styles.iconBubble}>
            <MaterialIcon name="location_on" size={18} color={COLORS.textMuted} />
          </View>
          <View style={styles.cardRowText}>
            <Text style={[styles.textSm, styles.textMuted]}>{address.line1}</Text>
            {address.line2 ? (
              <Text style={[styles.textXs, styles.textMuted]}>{address.line2}</Text>
            ) : null}
          </View>
        </View>
      </View>
      <View style={styles.actionBar}>
        {actions.map((action) => (
          <Pressable key={action.label} style={styles.actionButton}>
            <View style={[styles.actionIcon, action.primary && styles.actionPrimary]}>
              <MaterialIcon
                name={action.icon}
                size={18}
                color={action.primary ? "#ffffff" : COLORS.textMuted}
              />
            </View>
            <Text
              style={[
                styles.textXs,
                action.primary ? styles.primaryText : styles.textMuted,
                styles.actionLabel,
              ]}
            >
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </Pressable>
  );
}

export default function JobsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<JobCategory>("open");
  const { jobs } = useJobsList(activeTab);

  const grouped = useMemo(() => {
    const today = startOfDay(new Date());
    const groups = new Map<string, { label: string; date?: Date; items: JobListItem[] }>();

    jobs.forEach((job) => {
      if (!job.startsAt) {
        const existing = groups.get("unscheduled") ?? { label: "Unscheduled", items: [] };
        existing.items.push(job);
        groups.set("unscheduled", existing);
        return;
      }

      const date = startOfDay(new Date(job.startsAt));
      const key = formatDateKey(date);
      const label = formatDayLabel(date, today);
      const existing = groups.get(key) ?? { label, date, items: [] };
      existing.items.push(job);
      groups.set(key, existing);
    });

    const list = Array.from(groups.entries())
      .map(([key, value]) => ({ key, ...value }))
      .sort((a, b) => {
        if (a.key === "unscheduled") {
          return -1;
        }
        if (b.key === "unscheduled") {
          return 1;
        }
        return (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0);
      });

    return list;
  }, [jobs]);

  const actions = activeTab === "open" ? OPEN_ACTIONS : SCHEDULED_ACTIONS;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 110 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Jobs</Text>
          <View style={styles.headerActions}>
            <Pressable style={styles.headerButton}>
              <MaterialIcon name="search" size={20} color={COLORS.textMuted} />
            </Pressable>
            <Pressable style={styles.headerButton}>
              <MaterialIcon name="filter_list" size={20} color={COLORS.textMuted} />
            </Pressable>
            <Pressable
              style={[styles.headerButton, styles.headerPrimary]}
              onPress={() => router.push("/jobs/new")}
            >
              <MaterialIcon name="add" size={20} color="#ffffff" />
            </Pressable>
          </View>
        </View>
        <SwipeBlocker>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabRow}
          >
            {TAB_OPTIONS.map((tab) => {
              const isActive = tab.key === activeTab;
              return (
                <Pressable
                  key={tab.key}
                  style={[
                    styles.tabButton,
                    isActive ? styles.tabButtonActive : styles.tabButtonInactive,
                  ]}
                  onPress={() => setActiveTab(tab.key)}
                >
                  <Text
                    style={[
                      styles.textSm,
                      styles.textSemiBold,
                      isActive ? styles.tabTextActive : styles.tabTextInactive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </SwipeBlocker>
      </View>
      <ScrollView
        contentContainerStyle={[styles.listContent, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {grouped.map((group) => (
          <View key={group.key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.textXs, styles.textMuted, styles.sectionLabel]}>
                {group.label}
              </Text>
              <View style={styles.sectionDivider} />
            </View>
            {group.items.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                actions={actions}
                onPress={() => router.push(`/jobs/${job.id}`)}
              />
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  textBase: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    color: COLORS.text,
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
  primaryText: {
    color: COLORS.primary,
  },
  header: {
    paddingTop: 110,
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    backgroundColor: COLORS.background,
    zIndex: 20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 24,
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.6)",
  },
  headerPrimary: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  tabRow: {
    gap: 10,
    paddingRight: 20,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  tabButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  tabButtonInactive: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.divider,
  },
  tabTextActive: {
    color: "#ffffff",
  },
  tabTextInactive: {
    color: COLORS.textMuted,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 140,
    gap: 18,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sectionLabel: {
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sectionDivider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.divider,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    overflow: "hidden",
  },
  cardAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  cardBody: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16,
  },
  cardHeaderLeft: {
    flex: 1,
    gap: 6,
  },
  cardTime: {
    alignItems: "flex-end",
    gap: 2,
  },
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  cardRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  iconBubble: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },
  cardRowText: {
    flex: 1,
    gap: 2,
  },
  actionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    backgroundColor: "#f8fafc",
  },
  actionButton: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.divider,
    alignItems: "center",
    justifyContent: "center",
  },
  actionPrimary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  actionLabel: {
    textAlign: "center",
  },
});
