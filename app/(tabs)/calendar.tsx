import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FloatingNav } from "@/components/floating-nav";
import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { useJobs } from "@/hooks/use-jobs";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatMonthLabel(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(date);
}

function formatAgendaLabel(date: Date, today: Date) {
  if (formatDateKey(date) === formatDateKey(today)) {
    return "Today";
  }
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

function getMonthGrid(month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, monthIndex, day));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  while (cells.length < 42) {
    cells.push(null);
  }
  return cells;
}

function useMonthDots(month: Date) {
  const [dots, setDots] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;

    const fetchDots = async () => {
      if (!hasSupabaseConfig || !supabase) {
        const today = startOfDay(new Date());
        const tomorrow = addDays(today, 1);
        const fallback = new Set<string>([formatDateKey(today), formatDateKey(tomorrow)]);
        if (!cancelled) {
          setDots(fallback);
        }
        return;
      }

      const start = new Date(month.getFullYear(), month.getMonth(), 1);
      const end = new Date(month.getFullYear(), month.getMonth() + 1, 1);

      const query = supabase
        .from("jobs")
        .select("scheduled_start")
        .gte("scheduled_start", start.toISOString())
        .lt("scheduled_start", end.toISOString());

      const { data, error } = await query;
      if (cancelled) {
        return;
      }
      if (error || !data) {
        setDots(new Set());
        return;
      }

      const next = new Set<string>();
      data.forEach((row: { scheduled_start?: string | null }) => {
        if (!row.scheduled_start) {
          return;
        }
        const date = new Date(row.scheduled_start);
        next.add(formatDateKey(date));
      });
      setDots(next);
    };

    fetchDots();

    return () => {
      cancelled = true;
    };
  }, [month]);

  return dots;
}

function CalendarJobCard({
  title,
  location,
  time,
  status,
  isLast,
}: {
  title: string;
  location: string;
  time: string;
  status: "in_progress" | "scheduled" | "pending";
  isLast: boolean;
}) {
  const statusLabel =
    status === "in_progress" ? "In progress" : status === "pending" ? "Pending" : "Scheduled";
  const statusPillStyle =
    status === "in_progress"
      ? styles.statusPillActive
      : status === "pending"
        ? styles.statusPillMuted
        : styles.statusPillMuted;
  const statusTextStyle =
    status === "in_progress" ? styles.statusTextActive : styles.statusTextMuted;
  const dotStyle = status === "in_progress" ? styles.timelineDotActive : styles.timelineDotInactive;

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <Text
          style={[
            styles.textSm,
            styles.textSemiBold,
            status === "in_progress" ? styles.textDefault : styles.textMuted,
          ]}
        >
          {time}
        </Text>
        <View style={[styles.timelineDot, dotStyle]} />
        {!isLast ? <View style={styles.timelineLine} /> : null}
      </View>
      <View style={styles.timelineCard}>
        <View style={styles.timelineHeader}>
          <Text style={[styles.textBase, styles.textSemiBold]}>{title}</Text>
          <View style={[styles.statusPill, statusPillStyle]}>
            <Text style={[styles.textXs, styles.textSemiBold, statusTextStyle]}>{statusLabel}</Text>
          </View>
        </View>
        <Text style={[styles.textSm, styles.textMuted]}>{location}</Text>
        <View style={styles.actionRowCompact}>
          <Pressable style={styles.compactButton}>
            <MaterialIcon name="play_arrow" size={18} color={COLORS.textMuted} />
          </Pressable>
          <Pressable style={styles.compactButton}>
            <MaterialIcon name="call" size={18} color={COLORS.textMuted} />
          </Pressable>
          <Pressable style={[styles.compactButton, styles.compactPrimary]}>
            <MaterialIcon name="near_me" size={18} color={COLORS.primary} />
          </Pressable>
          <Pressable style={[styles.compactButton, styles.compactSuccess]}>
            <MaterialIcon name="check" size={18} color={COLORS.success} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const today = useMemo(() => startOfDay(new Date()), []);
  const [month, setMonth] = useState<Date>(today);
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const dayOffset = useMemo(() => {
    const diff = startOfDay(selectedDate).getTime() - today.getTime();
    return Math.round(diff / (1000 * 60 * 60 * 24));
  }, [selectedDate, today]);

  const { jobCards, jobSummary } = useJobs(dayOffset);
  const dots = useMonthDots(month);
  const monthGrid = useMemo(() => getMonthGrid(month), [month]);

  const agendaLabel = formatAgendaLabel(selectedDate, today);

  const handleMonthChange = (direction: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + direction, 1);
    setMonth(next);
    if (
      next.getMonth() !== selectedDate.getMonth() ||
      next.getFullYear() !== selectedDate.getFullYear()
    ) {
      setSelectedDate(new Date(next.getFullYear(), next.getMonth(), 1));
    }
  };

  return (
    <View style={styles.screen}>
      <FloatingNav />
      <View style={[styles.calendarSection, { paddingTop: insets.top + 110 }]}>
        <View style={styles.monthHeader}>
          <Pressable style={styles.monthButton} onPress={() => handleMonthChange(-1)}>
            <MaterialIcon name="chevron_left" size={20} color={COLORS.text} />
          </Pressable>
          <Text style={[styles.textBase, styles.textSemiBold]}>{formatMonthLabel(month)}</Text>
          <Pressable style={styles.monthButton} onPress={() => handleMonthChange(1)}>
            <MaterialIcon name="chevron_right" size={20} color={COLORS.text} />
          </Pressable>
        </View>
        <View style={styles.weekdayRow}>
          {WEEKDAYS.map((day) => (
            <Text key={day} style={[styles.textXs, styles.textMuted, styles.weekdayLabel]}>
              {day}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {monthGrid.map((date, index) => {
            if (!date) {
              return <View key={`empty-${index}`} style={styles.gridCell} />;
            }
            const dateKey = formatDateKey(date);
            const isSelected = formatDateKey(date) === formatDateKey(selectedDate);
            const isToday = formatDateKey(date) === formatDateKey(today);
            const hasJobs = dots.has(dateKey);
            return (
              <Pressable
                key={dateKey}
                style={styles.gridCell}
                onPress={() => setSelectedDate(date)}
              >
                {isSelected ? (
                  <View style={styles.selectedDay}>
                    <Text style={[styles.textSm, styles.textOnPrimary, styles.textSemiBold]}>
                      {date.getDate()}
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.textSm, isToday ? styles.textSemiBold : styles.textMuted]}>
                    {date.getDate()}
                  </Text>
                )}
                {hasJobs ? (
                  <View style={[styles.dotIndicator, isSelected && styles.dotOnSelected]} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.agendaSheet}>
        <View style={styles.agendaHeader}>
          <View>
            <Text style={[styles.textLg, styles.textSemiBold]}>{agendaLabel}</Text>
            <Text style={[styles.textSm, styles.textMuted]}>
              {jobSummary.total > 0 ? `${jobSummary.total} jobs scheduled` : "No jobs scheduled"}
            </Text>
          </View>
          <Pressable style={styles.agendaHeaderButton}>
            <MaterialIcon name="calendar_view_day" size={20} color={COLORS.textMuted} />
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={[styles.timelineScroll, { paddingBottom: 120 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
        >
          {jobCards.map((job, index) => (
            <CalendarJobCard
              key={job.id}
              title={job.title}
              location={job.location}
              time={job.time}
              status={job.status}
              isLast={index === jobCards.length - 1}
            />
          ))}
        </ScrollView>
      </View>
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
  textLg: {
    fontFamily: FONTS.semibold,
    fontSize: 18,
    color: COLORS.text,
  },
  textSemiBold: {
    fontFamily: FONTS.semibold,
  },
  textOnPrimary: {
    color: "#fff",
  },
  textMuted: {
    color: COLORS.textMuted,
  },
  textDefault: {
    color: COLORS.text,
  },
  calendarSection: {
    paddingTop: 110,
    paddingHorizontal: 20,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  monthButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#eef2f7",
    alignItems: "center",
    justifyContent: "center",
  },
  weekdayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  weekdayLabel: {
    width: 36,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  gridCell: {
    width: 36,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  selectedDay: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  dotIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
    marginTop: 4,
  },
  dotOnSelected: {
    backgroundColor: "#ffffff",
  },
  agendaSheet: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: COLORS.divider,
    overflow: "hidden",
    paddingTop: 12,
  },
  agendaHeader: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  agendaHeaderButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
  },
  timelineScroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120,
    gap: 20,
  },
  timelineRow: {
    flexDirection: "row",
    gap: 12,
  },
  timelineLeft: {
    alignItems: "center",
    width: 44,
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
    backgroundColor: COLORS.dividerDark,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.divider,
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
    gap: 10,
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
  statusPillActive: {
    backgroundColor: COLORS.blueSoft,
  },
  statusPillMuted: {
    backgroundColor: "#f1f5f9",
  },
  statusTextActive: {
    color: COLORS.primary,
  },
  statusTextMuted: {
    color: COLORS.textMuted,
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
    backgroundColor: COLORS.blueSoft,
  },
  compactSuccess: {
    backgroundColor: "#e8f7ef",
  },
});
