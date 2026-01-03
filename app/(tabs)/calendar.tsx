import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  type GestureResponderHandlers,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { JobTimelineItem } from "@/components/job-timeline-item";
import { SwipeBlocker } from "@/components/swipe-blocker";
import { MaterialIcon } from "@/components/ui/material-icon";
import { COLORS, FONTS } from "@/constants/ui-tokens";
import { JobCardData, JobSummary, useJobs } from "@/hooks/use-jobs";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const MONTH_SWIPE_DISTANCE = 50;
const MONTH_SWIPE_VELOCITY = 0.35;
const HEADER_ROW_GAP = 14;
const MONTH_HEADER_GAP = 16;
const WEEKDAY_ROW_GAP = 8;
const GRID_BOTTOM_GAP = 20;
const MIN_COLLAPSED_HEIGHT = 220;
const MIN_ROW_HEIGHT = 28;
const MAX_ROW_HEIGHT = 36;
const MIN_ROW_GAP = 2;
const MAX_ROW_GAP = 4;
const JUMP_ROW_HEIGHT = 36;
const JUMP_VISIBLE_ROWS = 4;
const JUMP_WHEEL_HEIGHT = JUMP_ROW_HEIGHT * JUMP_VISIBLE_ROWS;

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
  while (cells.length < 35) {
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

function CalendarDrawer({
  isExpanded,
  onExpand,
  onCollapse,
  jobs,
  jobSummary,
  dayLabel,
  panHandlers,
  showHandle = true,
}: {
  isExpanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
  jobs: JobCardData[];
  jobSummary: JobSummary;
  dayLabel: string;
  panHandlers?: GestureResponderHandlers;
  showHandle?: boolean;
}) {
  const handlePress = isExpanded ? onCollapse : onExpand;

  return (
    <View style={styles.drawerExpanded}>
      <View style={styles.drawerHeaderContainer} {...(panHandlers ?? {})}>
        {showHandle ? (
          <Pressable style={styles.drawerHandleArea} onPress={handlePress} {...(panHandlers ?? {})}>
            <View style={styles.drawerHandle} />
          </Pressable>
        ) : null}
        <View style={styles.drawerHeaderRow} {...(panHandlers ?? {})}>
          <View style={styles.drawerHeaderLeft}>
            <Text style={[styles.textLg, styles.textBold]}>{dayLabel}</Text>
          </View>
          <Pressable style={styles.filterButton}>
            <MaterialIcon name="filter_list" size={18} color={COLORS.textMuted} />
            <Text style={[styles.textXs, styles.textSemiBold, styles.textMuted]}>Filter</Text>
          </Pressable>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.timelineScroll}
        showsVerticalScrollIndicator={false}
      >
        {jobs.map((job, index) => (
          <JobTimelineItem key={job.id} job={job} index={index} />
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const today = useMemo(() => startOfDay(new Date()), []);
  const [month, setMonth] = useState<Date>(today);
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isJumpOpen, setIsJumpOpen] = useState(false);
  const [jumpMonth, setJumpMonth] = useState(selectedDate.getMonth());
  const [jumpYear, setJumpYear] = useState(selectedDate.getFullYear());
  const translateY = useRef(new Animated.Value(0)).current;
  const offsetRef = useRef(0);
  const [headerRowHeight, setHeaderRowHeight] = useState(0);
  const [monthHeaderHeight, setMonthHeaderHeight] = useState(0);
  const [weekdayRowHeight, setWeekdayRowHeight] = useState(0);
  const monthScrollRef = useRef<ScrollView | null>(null);
  const yearScrollRef = useRef<ScrollView | null>(null);
  const dayOffset = useMemo(() => {
    const diff = startOfDay(selectedDate).getTime() - today.getTime();
    return Math.round(diff / (1000 * 60 * 60 * 24));
  }, [selectedDate, today]);

  const { jobCards, jobSummary } = useJobs(dayOffset);
  const dots = useMonthDots(month);
  const monthGrid = useMemo(() => getMonthGrid(month), [month]);
  const rowCount = useMemo(() => Math.max(5, Math.ceil(monthGrid.length / 7)), [monthGrid.length]);
  const isDayView = false;
  const yearRange = useMemo(() => {
    const currentYear = today.getFullYear();
    const startYear = currentYear - 50;
    const endYear = currentYear + 5;
    const years: number[] = [];
    for (let year = startYear; year <= endYear; year += 1) {
      years.push(year);
    }
    return years;
  }, [today]);

  const { gridHeight, rowGap, rowHeight, collapsedHeight } = useMemo(() => {
    const calendarPaddingTop = insets.top + 110;
    const reservedTop =
      calendarPaddingTop +
      headerRowHeight +
      monthHeaderHeight +
      weekdayRowHeight +
      HEADER_ROW_GAP +
      MONTH_HEADER_GAP +
      WEEKDAY_ROW_GAP;

    const availableForGrid = height - MIN_COLLAPSED_HEIGHT - reservedTop - GRID_BOTTOM_GAP;
    const safeAvailable = Math.max(0, availableForGrid);

    const nextRowGap = Math.max(
      MIN_ROW_GAP,
      Math.min(MAX_ROW_GAP, Math.round(safeAvailable * 0.01)),
    );
    const maxRowHeight = Math.floor((safeAvailable - nextRowGap * 5) / 6);
    const nextRowHeight = Math.max(MIN_ROW_HEIGHT, Math.min(MAX_ROW_HEIGHT, maxRowHeight));
    const nextGridHeight = nextRowHeight * rowCount + nextRowGap * (rowCount - 1);
    const nextCollapsedHeight = Math.max(
      MIN_COLLAPSED_HEIGHT,
      height - reservedTop - nextGridHeight - GRID_BOTTOM_GAP,
    );

    return {
      gridHeight: nextGridHeight,
      rowGap: nextRowGap,
      rowHeight: nextRowHeight,
      collapsedHeight: nextCollapsedHeight,
    };
  }, [headerRowHeight, height, insets.top, monthHeaderHeight, rowCount, weekdayRowHeight]);

  const agendaLabel = formatAgendaLabel(selectedDate, today);

  const expandedHeight = Math.max(500, Math.round(height * 0.8));
  const maxOffset = Math.max(0, expandedHeight - collapsedHeight);

  useEffect(() => {
    offsetRef.current = maxOffset;
    translateY.setValue(maxOffset);
    setIsExpanded(false);
  }, [maxOffset, translateY]);

  useEffect(() => {
    if (!isJumpOpen) {
      return;
    }
    const monthOffset = jumpMonth * JUMP_ROW_HEIGHT;
    const yearIndex = Math.max(0, yearRange.indexOf(jumpYear));
    const yearOffset = yearIndex * JUMP_ROW_HEIGHT;
    const handle = setTimeout(() => {
      monthScrollRef.current?.scrollTo({ y: monthOffset, animated: false });
      yearScrollRef.current?.scrollTo({ y: yearOffset, animated: false });
    }, 0);
    return () => clearTimeout(handle);
  }, [isJumpOpen, jumpMonth, jumpYear, yearRange]);

  const snapTo = useMemo(
    () => (expanded: boolean) => {
      const toValue = expanded ? 0 : maxOffset;
      offsetRef.current = toValue;
      setIsExpanded(expanded);
      Animated.spring(translateY, {
        toValue,
        useNativeDriver: true,
        tension: 120,
        friction: 18,
      }).start();
    },
    [maxOffset, translateY],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) => {
          const isVertical =
            Math.abs(gesture.dy) > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx);
          return isVertical;
        },
        onMoveShouldSetPanResponderCapture: (_, gesture) => {
          const isVertical =
            Math.abs(gesture.dy) > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx);
          return isVertical;
        },
        onPanResponderMove: (_, gesture) => {
          const next = Math.max(0, Math.min(maxOffset, offsetRef.current + gesture.dy));
          translateY.setValue(next);
        },
        onPanResponderRelease: (_, gesture) => {
          const next = Math.max(0, Math.min(maxOffset, offsetRef.current + gesture.dy));
          const shouldExpand = gesture.vy < -0.35 || next < maxOffset * 0.5;
          snapTo(shouldExpand);
        },
      }),
    [maxOffset, snapTo, translateY],
  );

  const handleMonthChange = React.useCallback(
    (direction: number) => {
      const next = new Date(month.getFullYear(), month.getMonth() + direction, 1);
      setMonth(next);
      if (
        next.getMonth() !== selectedDate.getMonth() ||
        next.getFullYear() !== selectedDate.getFullYear()
      ) {
        setSelectedDate(new Date(next.getFullYear(), next.getMonth(), 1));
      }
    },
    [month, selectedDate],
  );

  const handleOpenJump = React.useCallback(() => {
    setJumpMonth(today.getMonth());
    setJumpYear(today.getFullYear());
    setIsJumpOpen(true);
  }, [today]);

  const handleCloseJump = React.useCallback(() => {
    setIsJumpOpen(false);
  }, []);

  const handleApplyJump = React.useCallback(() => {
    const next = new Date(jumpYear, jumpMonth, 1);
    setMonth(next);
    setSelectedDate(next);
    setIsJumpOpen(false);
  }, [jumpMonth, jumpYear]);

  const monthPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) => {
          const isHorizontal =
            Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy);
          return isHorizontal;
        },
        onMoveShouldSetPanResponderCapture: (_, gesture) => {
          const isHorizontal =
            Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy);
          return isHorizontal;
        },
        onPanResponderRelease: (_, gesture) => {
          const swipeRight = gesture.dx > MONTH_SWIPE_DISTANCE || gesture.vx > MONTH_SWIPE_VELOCITY;
          const swipeLeft =
            gesture.dx < -MONTH_SWIPE_DISTANCE || gesture.vx < -MONTH_SWIPE_VELOCITY;
          if (swipeLeft) {
            handleMonthChange(1);
          } else if (swipeRight) {
            handleMonthChange(-1);
          }
        },
      }),
    [handleMonthChange],
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.calendarSection, { paddingTop: insets.top + 110 }]}>
        <View
          style={styles.headerRow}
          onLayout={(event) => {
            const next = event.nativeEvent.layout.height;
            if (next !== headerRowHeight) {
              setHeaderRowHeight(next);
            }
          }}
        >
          <Text style={styles.headerTitle}>Calendar</Text>
          <View style={styles.headerActions}>
            <Pressable style={styles.jumpButton} onPress={handleOpenJump}>
              <MaterialIcon name="calendar_month" size={18} color={COLORS.textMuted} />
              <Text style={[styles.textXs, styles.textSemiBold, styles.textMuted]}>Jump</Text>
            </Pressable>
          </View>
        </View>
        {!isDayView ? (
          <SwipeBlocker>
            <View {...monthPanResponder.panHandlers}>
              <View
                style={styles.monthHeader}
                onLayout={(event) => {
                  const next = event.nativeEvent.layout.height;
                  if (next !== monthHeaderHeight) {
                    setMonthHeaderHeight(next);
                  }
                }}
              >
                <Pressable style={styles.monthButton} onPress={() => handleMonthChange(-1)}>
                  <MaterialIcon name="chevron_left" size={20} color={COLORS.text} />
                </Pressable>
                <Text style={[styles.textBase, styles.textSemiBold]}>
                  {formatMonthLabel(month)}
                </Text>
                <Pressable style={styles.monthButton} onPress={() => handleMonthChange(1)}>
                  <MaterialIcon name="chevron_right" size={20} color={COLORS.text} />
                </Pressable>
              </View>
              <View
                style={styles.weekdayRow}
                onLayout={(event) => {
                  const next = event.nativeEvent.layout.height;
                  if (next !== weekdayRowHeight) {
                    setWeekdayRowHeight(next);
                  }
                }}
              >
                {WEEKDAYS.map((day) => (
                  <Text key={day} style={[styles.textXs, styles.textMuted, styles.weekdayLabel]}>
                    {day}
                  </Text>
                ))}
              </View>
              <View style={[styles.grid, { height: gridHeight, rowGap }]}>
                {monthGrid.map((date, index) => {
                  if (!date) {
                    return (
                      <View
                        key={`empty-${index}`}
                        style={[styles.gridCell, { height: rowHeight }]}
                      />
                    );
                  }
                  const dateKey = formatDateKey(date);
                  const isSelected = formatDateKey(date) === formatDateKey(selectedDate);
                  const isToday = formatDateKey(date) === formatDateKey(today);
                  const hasJobs = dots.has(dateKey);
                  return (
                    <Pressable
                      key={dateKey}
                      style={[styles.gridCell, { height: rowHeight }]}
                      onPress={() => setSelectedDate(date)}
                    >
                      {isSelected ? (
                        <View style={styles.selectedDay}>
                          <Text style={[styles.textSm, styles.textOnPrimary, styles.textSemiBold]}>
                            {date.getDate()}
                          </Text>
                        </View>
                      ) : (
                        <Text
                          style={[styles.textSm, isToday ? styles.textSemiBold : styles.textMuted]}
                        >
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
          </SwipeBlocker>
        ) : null}
      </View>

      {isDayView ? (
        <View style={[styles.dayViewContainer, { paddingBottom: insets.bottom }]}>
          <CalendarDrawer
            isExpanded
            onExpand={() => {}}
            onCollapse={() => {}}
            jobs={jobCards}
            jobSummary={jobSummary}
            dayLabel={agendaLabel}
            showHandle={false}
          />
        </View>
      ) : (
        <Animated.View
          style={[
            styles.sheetBase,
            {
              height: expandedHeight,
              paddingBottom: insets.bottom,
              transform: [{ translateY }],
            },
          ]}
        >
          <CalendarDrawer
            isExpanded={isExpanded}
            onExpand={() => snapTo(true)}
            onCollapse={() => snapTo(false)}
            jobs={jobCards}
            jobSummary={jobSummary}
            dayLabel={agendaLabel}
            panHandlers={panResponder.panHandlers}
          />
        </Animated.View>
      )}
      <Modal visible={isJumpOpen} transparent animationType="fade" onRequestClose={handleCloseJump}>
        <Pressable style={styles.jumpOverlay} onPress={handleCloseJump}>
          <Pressable style={styles.jumpCard} onPress={(event) => event.stopPropagation()}>
            <View style={styles.jumpHeaderRow}>
              <Pressable onPress={handleCloseJump} style={styles.jumpHeaderButton}>
                <Text style={[styles.textSm, styles.textMuted, styles.textSemiBold]}>Cancel</Text>
              </Pressable>
              <Text style={[styles.textBase, styles.textSemiBold]}>Jump to</Text>
              <Pressable onPress={handleApplyJump} style={styles.jumpHeaderButton}>
                <Text style={[styles.textSm, styles.textSemiBold, styles.primaryText]}>Done</Text>
              </Pressable>
            </View>
            <View style={styles.jumpWheel}>
              <View style={styles.jumpSelectionBand} pointerEvents="none" />
              <View style={styles.jumpFadeTop} pointerEvents="none" />
              <View style={styles.jumpFadeBottom} pointerEvents="none" />
              <View style={styles.jumpColumn}>
                <ScrollView
                  ref={monthScrollRef}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={JUMP_ROW_HEIGHT}
                  snapToAlignment="center"
                  decelerationRate="fast"
                  style={styles.jumpWheelScroll}
                  onScroll={(event) => {
                    const offsetY = event.nativeEvent.contentOffset.y;
                    const index = Math.round(offsetY / JUMP_ROW_HEIGHT);
                    const clamped = Math.min(Math.max(index, 0), MONTHS.length - 1);
                    if (clamped !== jumpMonth) {
                      setJumpMonth(clamped);
                    }
                  }}
                  scrollEventThrottle={16}
                  contentContainerStyle={styles.jumpWheelContent}
                >
                  {MONTHS.map((label, index) => {
                    const isSelected = index === jumpMonth;
                    return (
                      <Pressable
                        key={label}
                        style={[styles.jumpOption, isSelected && styles.jumpOptionSelected]}
                        onPress={() => setJumpMonth(index)}
                      >
                        <Text
                          style={[
                            isSelected ? styles.jumpOptionTextSelected : styles.jumpOptionText,
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
              <View style={styles.jumpDivider} />
              <View style={styles.jumpColumn}>
                <ScrollView
                  ref={yearScrollRef}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={JUMP_ROW_HEIGHT}
                  snapToAlignment="center"
                  decelerationRate="fast"
                  style={styles.jumpWheelScroll}
                  onScroll={(event) => {
                    const offsetY = event.nativeEvent.contentOffset.y;
                    const index = Math.round(offsetY / JUMP_ROW_HEIGHT);
                    const clamped = Math.min(Math.max(index, 0), yearRange.length - 1);
                    const nextYear = yearRange[clamped];
                    if (nextYear !== jumpYear) {
                      setJumpYear(nextYear);
                    }
                  }}
                  scrollEventThrottle={16}
                  contentContainerStyle={styles.jumpWheelContent}
                >
                  {yearRange.map((year) => {
                    const isSelected = year === jumpYear;
                    return (
                      <Pressable
                        key={year}
                        style={[styles.jumpOption, isSelected && styles.jumpOptionSelected]}
                        onPress={() => setJumpYear(year)}
                      >
                        <Text
                          style={[
                            isSelected ? styles.jumpOptionTextSelected : styles.jumpOptionText,
                          ]}
                        >
                          {year}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  textBold: {
    fontFamily: FONTS.bold,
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
  textSoft: {
    color: COLORS.textSoft,
  },
  textDefault: {
    color: COLORS.text,
  },
  primaryText: {
    color: COLORS.primary,
  },
  calendarSection: {
    paddingTop: 110,
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: HEADER_ROW_GAP,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.text,
  },
  jumpButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.divider,
    backgroundColor: COLORS.surface,
  },
  jumpOverlay: {
    flex: 1,
    backgroundColor: "rgba(17, 20, 24, 0.35)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  jumpCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  jumpHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  jumpHeaderButton: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  jumpWheel: {
    flexDirection: "row",
    gap: 10,
    height: JUMP_WHEEL_HEIGHT + 12,
    paddingVertical: 6,
    backgroundColor: COLORS.cardSoft,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.divider,
    overflow: "hidden",
  },
  jumpSelectionBand: {
    position: "absolute",
    left: 0,
    right: 0,
    top: (JUMP_WHEEL_HEIGHT - JUMP_ROW_HEIGHT) / 2 + 6,
    height: JUMP_ROW_HEIGHT,
    backgroundColor: "rgba(25, 127, 230, 0.06)",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.35)",
  },
  jumpFadeTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 22,
    backgroundColor: "rgba(248, 250, 252, 0.9)",
  },
  jumpFadeBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 22,
    backgroundColor: "rgba(248, 250, 252, 0.9)",
  },
  jumpColumn: {
    flex: 1,
    alignItems: "stretch",
  },
  jumpDivider: {
    width: 1,
    backgroundColor: "#e5e7eb",
  },
  jumpWheelScroll: {
    height: JUMP_WHEEL_HEIGHT,
  },
  jumpWheelContent: {
    paddingVertical: (JUMP_WHEEL_HEIGHT - JUMP_ROW_HEIGHT) / 2,
  },
  jumpOption: {
    height: JUMP_ROW_HEIGHT,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  jumpOptionSelected: {
    backgroundColor: "transparent",
  },
  jumpOptionText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  jumpOptionTextSelected: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.text,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: MONTH_HEADER_GAP,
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
    alignItems: "center",
    marginBottom: WEEKDAY_ROW_GAP,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: GRID_BOTTOM_GAP,
  },
  gridCell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    justifyContent: "center",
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
  sheetBase: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    borderColor: "#e5e7eb",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -8 },
    elevation: 12,
    zIndex: 80,
  },
  dayViewContainer: {
    flex: 1,
    marginTop: 8,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    borderColor: "#e5e7eb",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -6 },
    elevation: 10,
  },
  drawerExpanded: {
    flex: 1,
  },
  drawerHeaderContainer: {
    backgroundColor: "#ffffff",
    paddingBottom: 8,
  },
  drawerHandleArea: {
    alignItems: "center",
    paddingVertical: 12,
    minHeight: 32,
  },
  drawerHandle: {
    width: 46,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#d1d5db",
    opacity: 0.7,
  },
  drawerHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 18,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  drawerHeaderLeft: {
    gap: 4,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#eef2f7",
  },
  drawerHeaderMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.dividerDark,
  },
  timelineScroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120,
    gap: 20,
  },
});
