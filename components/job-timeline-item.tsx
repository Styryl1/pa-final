import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import type { JobCardData } from "@/hooks/use-jobs";

const DEFAULT_DURATION_MINUTES = 120;

function parseTime(value: string) {
  const match = value.match(/(\d{1,2}):(\d{2})/);
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }
  return { hours, minutes };
}

function formatTime(hours: number, minutes: number) {
  const nextHours = ((hours % 24) + 24) % 24;
  const nextMinutes = ((minutes % 60) + 60) % 60;
  return `${String(nextHours).padStart(2, "0")}:${String(nextMinutes).padStart(2, "0")}`;
}

function addMinutes(time: string, minutesToAdd: number) {
  const parsed = parseTime(time);
  if (!parsed) {
    return "--:--";
  }
  const totalMinutes = parsed.hours * 60 + parsed.minutes + minutesToAdd;
  const nextHours = Math.floor((totalMinutes / 60) % 24);
  const nextMinutes = totalMinutes % 60;
  return formatTime(nextHours, nextMinutes);
}

function getTimeRange(job: JobCardData) {
  const rawRange = job.timeRange?.replace(/\s/g, "");
  if (rawRange) {
    const separator = rawRange.includes("–") ? "–" : "-";
    const parts = rawRange.split(separator);
    const start = parts[0] || job.time;
    const end = parts[1] || addMinutes(start, DEFAULT_DURATION_MINUTES);
    return { start, end };
  }

  const start = job.time || "--:--";
  const end = addMinutes(start, DEFAULT_DURATION_MINUTES);
  return { start, end };
}

export function JobTimelineItem({ job, index }: { job: JobCardData; index: number }) {
  const isPrimary = index === 0;
  const statusStyle =
    job.status === "in_progress" ? styles.statusInProgress : styles.statusScheduled;
  const statusLabel =
    job.status === "in_progress"
      ? "In Progress"
      : job.status === "pending"
        ? "Pending"
        : "Scheduled";
  const { start, end } = getTimeRange(job);

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <Text
          style={[
            styles.timeText,
            styles.textSemiBold,
            isPrimary ? styles.textDefault : styles.textSoft,
          ]}
        >
          {start}
        </Text>
        <View
          style={[
            styles.timelineDot,
            isPrimary ? styles.timelineDotActive : styles.timelineDotInactive,
          ]}
        />
        <View style={styles.timelineLineColumn}>
          <View style={styles.timelineLine} />
          <View
            style={[
              styles.timelineDot,
              styles.timelineDotRange,
              isPrimary ? styles.timelineDotActive : styles.timelineDotInactive,
            ]}
          />
        </View>
        <Text
          style={[
            styles.timeText,
            styles.textSemiBold,
            isPrimary ? styles.textDefault : styles.textSoft,
          ]}
        >
          {end}
        </Text>
      </View>
      <View style={styles.timelineCard}>
        <View style={styles.timelineHeader}>
          <Text style={[styles.textLg, styles.textBold]}>{job.title}</Text>
          <View style={[styles.statusPill, statusStyle]}>
            <Text
              style={[
                styles.textXs,
                styles.textSemiBold,
                job.status === "in_progress" ? styles.primaryText : styles.textMuted,
              ]}
            >
              {statusLabel}
            </Text>
          </View>
        </View>
        <View style={styles.timelineMeta}>
          <MaterialIcon name="location_on" size={16} color={COLORS.textSoft} />
          <Text style={[styles.textSm, styles.textMuted]}>{job.location}</Text>
        </View>
        {job.description ? (
          <View style={styles.timelineDescription}>
            <Text style={[styles.textSm, styles.textDefault]}>{job.description}</Text>
          </View>
        ) : null}
        <View style={styles.actionRowCompact}>
          <Pressable style={styles.compactButton}>
            <MaterialIcon name="play_arrow" size={20} color={COLORS.textMuted} />
          </Pressable>
          <Pressable style={styles.compactButton}>
            <MaterialIcon name="call" size={20} color={COLORS.textMuted} />
          </Pressable>
          <Pressable style={[styles.compactButton, styles.compactPrimary]}>
            <MaterialIcon name="near_me" size={20} color={COLORS.primary} />
          </Pressable>
          <Pressable style={[styles.compactButton, styles.compactSuccess]}>
            <MaterialIcon name="check" size={20} color={COLORS.success} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  textLg: {
    fontFamily: FONTS.semibold,
    fontSize: 18,
    color: COLORS.text,
  },
  textBold: {
    fontFamily: FONTS.bold,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
  },
  textMuted: {
    color: COLORS.textMuted,
  },
  textSoft: {
    color: COLORS.textSoft,
  },
  textDefault: {
    color: COLORS.text,
  },
  primaryText: {
    color: COLORS.primary,
  },
  timeText: {
    fontSize: 11,
  },
  timelineRow: {
    flexDirection: "row",
    gap: 12,
  },
  timelineLeft: {
    alignItems: "center",
    width: 48,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 6,
    marginBottom: 6,
  },
  timelineDotActive: {
    backgroundColor: COLORS.primary,
  },
  timelineDotInactive: {
    backgroundColor: "#d1d5db",
  },
  timelineLineColumn: {
    flex: 1,
    alignItems: "center",
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#e5e7eb",
  },
  timelineDotRange: {
    marginTop: 6,
  },
  timelineCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    gap: 12,
  },
  timelineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#f1f5f9",
  },
  statusInProgress: {
    backgroundColor: COLORS.blueSoft,
  },
  statusScheduled: {
    backgroundColor: "#f1f5f9",
  },
  timelineMeta: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  timelineDescription: {
    backgroundColor: COLORS.cardSoft,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  actionRowCompact: {
    flexDirection: "row",
    gap: 10,
  },
  compactButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#f3f4f6",
    alignItems: "center",
  },
  compactPrimary: {
    backgroundColor: "#e8f1fd",
  },
  compactSuccess: {
    backgroundColor: "#e8f7ef",
  },
});
